"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";

type UploadResult = {
  fileName: string;
  status: "uploaded" | "failed";
  message?: string;
  webViewLink?: string;
};

const ACCEPTED_TYPES = "image/*,video/*";

export function UploadForm() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [results, setResults] = useState<UploadResult[]>([]);

  const totalSizeLabel = useMemo(() => {
    const totalBytes = selectedFiles.reduce((sum, file) => sum + file.size, 0);
    if (!totalBytes) {
      return "0 MB";
    }

    return `${(totalBytes / 1024 / 1024).toFixed(1)} MB`;
  }, [selectedFiles]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    setSelectedFiles(files);
    setResults([]);
    setErrorMessage(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedFiles.length) {
      setErrorMessage("Selecteaza cel putin un fisier.");
      return;
    }

    const formData = new FormData();
    selectedFiles.forEach((file) => {
      formData.append("files", file);
    });

    setIsUploading(true);
    setErrorMessage(null);
    setResults([]);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        error?: string;
        results?: UploadResult[];
      };

      if (!response.ok) {
        setErrorMessage(payload.error ?? "Upload-ul a esuat.");
        return;
      }

      setResults(payload.results ?? []);
    } catch {
      setErrorMessage("A aparut o eroare de retea. Incearca din nou.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form className="upload-card" onSubmit={handleSubmit}>
      <div className="hero-copy">
        <p className="eyebrow">Albumul nostru</p>
        <h1>Adauga poze si video de la nunta</h1>
        <p className="description">
          Deschide galeria telefonului, selecteaza oricate fisiere vrei si incarca-le direct in folderul nostru Google Drive.
        </p>
      </div>

      <div className="uploader">
        <input
          accept={ACCEPTED_TYPES}
          className="file-input"
          id="media-upload"
          multiple
          name="files"
          onChange={handleFileChange}
          type="file"
        />
        <span className="uploader-title">Adauga poze</span>
        <span className="uploader-subtitle">Merge pe Android si iPhone. Poti selecta poze si video.</span>
      </div>

      <div className="selection-summary">
        <strong>{selectedFiles.length}</strong>
        <span>fisiere selectate</span>
        <span className="separator">•</span>
        <span>{totalSizeLabel}</span>
      </div>

      {selectedFiles.length > 0 ? (
        <ul className="file-list">
          {selectedFiles.map((file) => (
            <li key={`${file.name}-${file.lastModified}`} className="file-row">
              <span className="file-name">{file.name}</span>
              <span className="file-meta">{(file.size / 1024 / 1024).toFixed(1)} MB</span>
            </li>
          ))}
        </ul>
      ) : null}

      {errorMessage ? <p className="status error">{errorMessage}</p> : null}

      {results.length > 0 ? (
        <ul className="result-list">
          {results.map((result) => (
            <li key={`${result.fileName}-${result.status}`} className={`status ${result.status}`}>
              <span>{result.fileName}</span>
              <span>{result.status === "uploaded" ? "Incarcat" : result.message ?? "Eroare"}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <button className="primary-button" disabled={isUploading} type="submit">
        {isUploading ? "Se incarca..." : "Incarca in Google Drive"}
      </button>
    </form>
  );
}