export const componentCode = `"use client";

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
                {file.size >= MB ? \`\${(file.size / MB).toFixed(1)} MB\` : \`\${Math.max(1, Math.round(file.size / 1024))} KB\`} · {done ? "Uploaded" : \`\${Math.round(progress)}%\`}
              </span>
            </span>
            <button ref={removeRef} type="button" className="upload-dropzone__remove" onClick={remove} aria-label={\`Remove \${file.name}\`}>
              <MorphIcon icon={X} size={16} strokeWidth={2.2} />
            </button>
          </div>
          <div
            className="upload-dropzone__track"
            role="progressbar"
            aria-label={\`Uploading \${file.name}\`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <span className="upload-dropzone__bar" style={{ width: \`\${progress}%\` }} />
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
        {file ? (done ? \`\${file.name} uploaded\` : \`Uploading \${file.name}\`) : ""}
      </span>
    </div>
  );
}

/* styles.css */
.upload-dropzone,
.upload-dropzone * {
  box-sizing: border-box;
}

.upload-dropzone {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  width: 288px;
  max-width: 100%;
  height: 132px;
  border: 1.5px dashed light-dark(#c9ced8, #3a3f48);
  border-radius: 18px;
  background: light-dark(#ffffff, #121418);
  box-shadow: 0 10px 24px light-dark(rgba(246, 247, 249, .35), rgba(0, 0, 0, .35));
  color: light-dark(#14181e, #f2f4f6);
  font-family: inherit;
  transition:
    transform .35s cubic-bezier(.16, 1, .3, 1),
    border-color .2s ease,
    background-color .2s ease,
    box-shadow .35s cubic-bezier(.16, 1, .3, 1);
}

.upload-dropzone[data-state="file"] {
  border-style: solid;
  border-color: light-dark(#dfe3ea, #2b2f36);
}

.upload-dropzone[data-over="true"] {
  border-style: solid;
  border-color: #f97316;
  background: light-dark(#fff7ed, #1d1611);
  box-shadow:
    0 10px 24px light-dark(rgba(246, 247, 249, .35), rgba(0, 0, 0, .35)),
    0 8px 28px rgba(249, 115, 22, .3);
  transform: scale(1.03);
}

.upload-dropzone__input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}

.upload-dropzone__status {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.upload-dropzone__zone {
  appearance: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: 16px;
  background: transparent;
  padding: 0 16px;
  color: inherit;
  font-family: inherit;
  cursor: pointer;
  touch-action: manipulation;
}

.upload-dropzone__zone:focus-visible,
.upload-dropzone__remove:focus-visible {
  outline: 2px solid #f97316;
  outline-offset: 4px;
}

.upload-dropzone__badge {
  display: grid;
  width: 40px;
  height: 40px;
  margin-bottom: 6px;
  place-items: center;
  border-radius: 999px;
  background: light-dark(#f0f2f5, #1b1e23);
  color: light-dark(#5b6472, #9aa3ae);
  transition: background-color .2s ease, color .2s ease;
}

.upload-dropzone[data-over="true"] .upload-dropzone__badge {
  background: #f97316;
  color: #fff;
}

.upload-dropzone[data-over="true"] .upload-dropzone__badge-icon {
  animation: upload-dropzone-bob .9s cubic-bezier(.16, 1, .3, 1) infinite alternate;
}

.upload-dropzone__title {
  display: grid;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: -.01em;
  line-height: 1.2;
}

.upload-dropzone__text {
  grid-area: 1 / 1;
  justify-self: center;
  white-space: nowrap;
  transition: opacity .24s ease, transform .32s cubic-bezier(.16, 1, .3, 1), visibility .24s;
}

.upload-dropzone__text[data-active="false"] {
  visibility: hidden;
  opacity: 0;
  transform: translateY(6px);
}

.upload-dropzone__link {
  color: #f97316;
}

.upload-dropzone__hint {
  color: light-dark(#5b6472, #9aa3ae);
  font-size: 12.5px;
  line-height: 1.2;
}

.upload-dropzone__file {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
  padding: 0 16px 0 18px;
  animation: upload-dropzone-enter .45s cubic-bezier(.16, 1, .3, 1);
}

.upload-dropzone__row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.upload-dropzone__tile {
  display: grid;
  flex: none;
  width: 40px;
  height: 40px;
  place-items: center;
  border-radius: 12px;
  background: rgba(249, 115, 22, .12);
  color: #f97316;
}

.upload-dropzone__meta {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.upload-dropzone__name {
  overflow: hidden;
  font-size: 14.5px;
  font-weight: 500;
  letter-spacing: -.01em;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.upload-dropzone__detail {
  color: light-dark(#5b6472, #9aa3ae);
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.upload-dropzone__remove {
  appearance: none;
  display: grid;
  flex: none;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 0;
  border-radius: 999px;
  background: transparent;
  padding: 0;
  color: light-dark(#5b6472, #9aa3ae);
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color .2s ease, color .2s ease;
}

.upload-dropzone__remove:hover {
  background: light-dark(#f0f2f5, #1b1e23);
  color: light-dark(#14181e, #f2f4f6);
}

.upload-dropzone__track {
  position: relative;
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: light-dark(#eef0f3, #20242a);
}

.upload-dropzone__bar {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: inherit;
  background: #f97316;
  transition: width .12s linear;
}

@keyframes upload-dropzone-bob {
  from {
    transform: translateY(1px);
  }
  to {
    transform: translateY(-4px);
  }
}

@keyframes upload-dropzone-enter {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .upload-dropzone,
  .upload-dropzone__text,
  .upload-dropzone__bar {
    transition: none;
  }

  .upload-dropzone[data-over="true"] {
    transform: none;
  }

  .upload-dropzone[data-over="true"] .upload-dropzone__badge-icon,
  .upload-dropzone__file {
    animation: none;
  }
}`;

export const tailwindCode = `"use client";

import { Check, CloudUpload, FileText, X } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useEffect, useId, useRef, useState } from "react";
import type { DragEvent as ReactDragEvent } from "react";

const TICK_MS = 90;
const MB = 1024 * 1024;

const keyframes = \`
@keyframes upload-dropzone-bob {
  from { transform: translateY(1px); }
  to { transform: translateY(-4px); }
}
@keyframes upload-dropzone-enter {
  from { opacity: 0; transform: translateY(6px); }
}\`;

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
    const timeout = window.setTimeout(() => setProgress((current) => Math.min(100, current + 2 + (100 - current) * 0.08)), TICK_MS);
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
    <>
      <style>{keyframes}</style>
      <div
        className="group/drop relative grid grid-cols-[minmax(0,1fr)] h-[132px] w-[288px] max-w-full rounded-[18px] border-[1.5px] border-dashed border-[color:light-dark(#c9ced8,#3a3f48)] bg-[color:light-dark(#ffffff,#121418)] text-[color:light-dark(#14181e,#f2f4f6)] [font-family:inherit] [box-shadow:0_10px_24px_light-dark(rgba(246,247,249,.35),rgba(0,0,0,.35))] [transition:transform_.35s_cubic-bezier(.16,1,.3,1),border-color_.2s_ease,background-color_.2s_ease,box-shadow_.35s_cubic-bezier(.16,1,.3,1)] data-[state=file]:data-[over=false]:border-solid data-[state=file]:data-[over=false]:border-[color:light-dark(#dfe3ea,#2b2f36)] data-[over=true]:border-solid data-[over=true]:border-[#f97316] data-[over=true]:bg-[color:light-dark(#fff7ed,#1d1611)] data-[over=true]:[box-shadow:0_10px_24px_light-dark(rgba(246,247,249,.35),rgba(0,0,0,.35)),0_8px_28px_rgba(249,115,22,.3)] motion-safe:data-[over=true]:[transform:scale(1.03)] motion-reduce:[transition:none]"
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
          className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0"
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
          <div className="flex flex-col justify-center gap-[14px] pr-[16px] pl-[18px] motion-safe:[animation:upload-dropzone-enter_.45s_cubic-bezier(.16,1,.3,1)]">
            <div className="flex min-w-0 items-center gap-[12px]">
              <span
                className="grid size-[40px] shrink-0 place-items-center rounded-[12px] bg-[rgba(249,115,22,.12)] text-[#f97316]"
                aria-hidden="true"
              >
                <MorphIcon icon={done ? Check : FileText} size={19} strokeWidth={2.2} spring="snappy" reducedMotion="user" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-[4px]">
                <span className="overflow-hidden text-ellipsis whitespace-nowrap text-[14.5px] font-medium leading-[1.2] tracking-[-.01em]">
                  {file.name}
                </span>
                <span className="text-[12.5px] leading-[1.2] tabular-nums text-[color:light-dark(#5b6472,#9aa3ae)]">
                  {file.size >= MB ? \`\${(file.size / MB).toFixed(1)} MB\` : \`\${Math.max(1, Math.round(file.size / 1024))} KB\`} ·{" "}
                  {done ? "Uploaded" : \`\${Math.round(progress)}%\`}
                </span>
              </span>
              <button
                ref={removeRef}
                type="button"
                className="grid size-[30px] shrink-0 cursor-pointer appearance-none place-items-center rounded-full border-0 bg-transparent p-0 text-[color:light-dark(#5b6472,#9aa3ae)] touch-manipulation [transition:background-color_.2s_ease,color_.2s_ease] [&:hover]:bg-[color:light-dark(#f0f2f5,#1b1e23)] [&:hover]:text-[color:light-dark(#14181e,#f2f4f6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f97316]"
                onClick={remove}
                aria-label={\`Remove \${file.name}\`}
              >
                <MorphIcon icon={X} size={16} strokeWidth={2.2} />
              </button>
            </div>
            <div
              className="relative h-[6px] overflow-hidden rounded-full bg-[color:light-dark(#eef0f3,#20242a)]"
              role="progressbar"
              aria-label={\`Uploading \${file.name}\`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
            >
              <span
                className="absolute inset-y-0 left-0 rounded-[inherit] bg-[#f97316] [transition:width_.12s_linear] motion-reduce:[transition:none]"
                style={{ width: \`\${progress}%\` }}
              />
            </div>
          </div>
        ) : (
          <button
            ref={zoneRef}
            type="button"
            className="flex h-full w-full cursor-pointer appearance-none flex-col items-center justify-center gap-[4px] rounded-[16px] border-0 bg-transparent px-[16px] py-0 [color:inherit] [font-family:inherit] touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f97316]"
            aria-describedby={hintId}
            onClick={() => inputRef.current?.click()}
          >
            <span
              className="mb-[6px] grid size-[40px] place-items-center rounded-full bg-[color:light-dark(#f0f2f5,#1b1e23)] text-[color:light-dark(#5b6472,#9aa3ae)] [transition:background-color_.2s_ease,color_.2s_ease] group-data-[over=true]/drop:bg-[#f97316] group-data-[over=true]/drop:text-white"
              aria-hidden="true"
            >
              <MorphIcon
                icon={CloudUpload}
                className="motion-safe:group-data-[over=true]/drop:[animation:upload-dropzone-bob_.9s_cubic-bezier(.16,1,.3,1)_infinite_alternate]"
                size={20}
                strokeWidth={2}
              />
            </span>
            <span className="grid text-[15px] font-medium leading-[1.2] tracking-[-.01em]">
              <span
                className="justify-self-center whitespace-nowrap [grid-area:1/1] [transition:opacity_.24s_ease,transform_.32s_cubic-bezier(.16,1,.3,1),visibility_.24s] data-[active=false]:invisible data-[active=false]:opacity-0 data-[active=false]:[transform:translateY(6px)] motion-reduce:[transition:none]"
                data-active={!over}
              >
                Drop a file or <span className="text-[#f97316]">browse</span>
              </span>
              <span
                className="justify-self-center whitespace-nowrap [grid-area:1/1] [transition:opacity_.24s_ease,transform_.32s_cubic-bezier(.16,1,.3,1),visibility_.24s] data-[active=false]:invisible data-[active=false]:opacity-0 data-[active=false]:[transform:translateY(6px)] motion-reduce:[transition:none]"
                data-active={over}
              >
                Release to upload
              </span>
            </span>
            <span id={hintId} className="text-[12.5px] leading-[1.2] text-[color:light-dark(#5b6472,#9aa3ae)]">
              PNG, JPG or PDF · up to 10 MB
            </span>
          </button>
        )}
        <span className="absolute h-px w-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]" aria-live="polite">
          {file ? (done ? \`\${file.name} uploaded\` : \`Uploading \${file.name}\`) : ""}
        </span>
      </div>
    </>
  );
}`;
