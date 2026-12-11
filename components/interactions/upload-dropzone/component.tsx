"use client";

import "./styles.css";

import { Check, CloudUpload, FileText, X } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useEffect, useId, useRef, useState } from "react";
import type { DragEvent as ReactDragEvent } from "react";

const TICK_MS = 90;
const MB = 1024 * 1024;

export function UploadDropzone() {
  const [over, setOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const depth = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const zoneRef = useRef<HTMLButtonElement>(null);
  const removeRef = useRef<HTMLButtonElement>(null);
  const focusNext = useRef<"zone" | "remove" | null>(null);
  const hintId = useId();
  const done = file !== null && progress >= 100;

  useEffect(() => {
    if (!file || progress >= 100) return;
    const timeout = window.setTimeout(
      () => setProgress((current) => Math.min(100, current + 2 + (100 - current) * 0.08)),
      TICK_MS,
    );
    return () => window.clearTimeout(timeout);
  }, [file, progress]);

  useEffect(() => {
    const target = focusNext.current === "zone" ? zoneRef.current : focusNext.current === "remove" ? removeRef.current : null;
    focusNext.current = null;
    target?.focus();
  }, [file]);

  const remove = () => {
    if (document.activeElement === removeRef.current) focusNext.current = "zone";
    setFile(null);
    setProgress(0);
  };

  const isFileDrag = (event: ReactDragEvent<HTMLDivElement>) => event.dataTransfer.types.includes("Files");

  return (
    <div
      className="upload-dropzone"
      data-over={over}
      data-state={file ? "file" : "empty"}
      onDragEnter={(event) => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        depth.current += 1;
        setOver(true);
      }}
      onDragOver={(event) => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }}
      onDragLeave={(event) => {
        if (!isFileDrag(event)) return;
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setOver(false);
      }}
      onDrop={(event) => {
        if (!isFileDrag(event)) return;
        event.preventDefault();
        depth.current = 0;
        setOver(false);
        const dropped = event.dataTransfer.files[0];
        if (!dropped) return;
        setFile(dropped);
        setProgress(0);
      }}
    >
      <input
        ref={inputRef}
        className="upload-dropzone__input"
        type="file"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const chosen = event.target.files?.[0];
          event.target.value = "";
          if (!chosen) return;
          if (document.activeElement === zoneRef.current) focusNext.current = "remove";
          setFile(chosen);
          setProgress(0);
        }}
      />
      {file ? (
        <div className="upload-dropzone__file">
          <div className="upload-dropzone__row">
            <span className="upload-dropzone__tile" aria-hidden="true">
              <MorphIcon icon={done ? Check : FileText} size={19} strokeWidth={2.2} spring="snappy" reducedMotion="user" />
            </span>
            <span className="upload-dropzone__meta">
              <span className="upload-dropzone__name">{file.name}</span>
              <span className="upload-dropzone__detail">
                {file.size >= MB ? `${(file.size / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`} · {done ? "Uploaded" : `${Math.round(progress)}%`}
              </span>
            </span>
            <button ref={removeRef} type="button" className="upload-dropzone__remove" onClick={remove} aria-label={`Remove ${file.name}`}>
              <MorphIcon icon={X} size={16} strokeWidth={2.2} />
            </button>
          </div>
          <div
            className="upload-dropzone__track"
            role="progressbar"
            aria-label={`Uploading ${file.name}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <span className="upload-dropzone__bar" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : (
        <button ref={zoneRef} type="button" className="upload-dropzone__zone" aria-describedby={hintId} onClick={() => inputRef.current?.click()}>
          <span className="upload-dropzone__badge" aria-hidden="true">
            <MorphIcon icon={CloudUpload} className="upload-dropzone__badge-icon" size={20} strokeWidth={2} />
          </span>
          <span className="upload-dropzone__title">
            <span className="upload-dropzone__text" data-active={!over}>
              Drop a file or <span className="upload-dropzone__link">browse</span>
            </span>
            <span className="upload-dropzone__text" data-active={over}>
              Release to upload
            </span>
          </span>
          <span id={hintId} className="upload-dropzone__hint">
            PNG, JPG or PDF · up to 10 MB
          </span>
        </button>
      )}
      <span className="upload-dropzone__status" aria-live="polite">
        {file ? (done ? `${file.name} uploaded` : `Uploading ${file.name}`) : ""}
      </span>
    </div>
  );
}
