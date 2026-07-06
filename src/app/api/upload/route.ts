import { NextResponse } from "next/server";

import { uploadFileToDrive } from "@/lib/google-drive";

const ACCEPTED_PREFIXES = ["image/", "video/"];
const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024;
const MAX_FILES_PER_REQUEST = 30;

function isAcceptedMimeType(type: string) {
  return ACCEPTED_PREFIXES.some((prefix) => type.startsWith(prefix));
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const files = formData.getAll("files").filter((entry): entry is File => entry instanceof File);

    if (!files.length) {
      return NextResponse.json({ error: "Nu ai selectat niciun fisier." }, { status: 400 });
    }

    if (files.length > MAX_FILES_PER_REQUEST) {
      return NextResponse.json(
        { error: `Poti incarca maximum ${MAX_FILES_PER_REQUEST} fisiere odata.` },
        { status: 400 },
      );
    }

    const validationError = files.find(
      (file) => !isAcceptedMimeType(file.type) || file.size > MAX_FILE_SIZE_BYTES,
    );

    if (validationError) {
      return NextResponse.json(
        {
          error:
            "Unul dintre fisiere are un tip nepermis sau depaseste limita de 100 MB per fisier.",
        },
        { status: 400 },
      );
    }

    const results = await Promise.all(
      files.map(async (file) => {
        try {
          const uploaded = await uploadFileToDrive(file);
          return {
            fileName: file.name,
            status: "uploaded" as const,
            webViewLink: uploaded.webViewLink ?? undefined,
          };
        } catch (error) {
          const message = error instanceof Error ? error.message : "Upload esuat";

          return {
            fileName: file.name,
            status: "failed" as const,
            message,
          };
        }
      }),
    );

    return NextResponse.json({ results });
  } catch (error) {
    const message = error instanceof Error ? error.message : "A aparut o eroare neasteptata.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}