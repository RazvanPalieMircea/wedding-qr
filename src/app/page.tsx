import { UploadForm } from "@/components/upload-form";

export default function Home() {
  return (
    <main className="page-shell">
      <section className="backdrop" />
      <section className="content-shell">
        <UploadForm />
      </section>
    </main>
  );
}
