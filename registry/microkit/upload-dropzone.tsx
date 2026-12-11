"use client";

import { Check, CloudUpload, FileText, X } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useEffect, useId, useRef, useState } from "react";
import type { DragEvent as ReactDragEvent } from "react";

const TICK_MS = 90;
const MB = 1024 * 1024;

const keyframes = `
@keyframes upload-dropzone-bob {
  from { transform: translateY(1px); }
  to { transform: translateY(-4px); }
}
@keyframes upload-dropzone-enter {
  from { opacity: 0; transform: translateY(6px); }
}`;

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
                  {file.size >= MB ? `${(file.size / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`} ·{" "}
                  {done ? "Uploaded" : `${Math.round(progress)}%`}
                </span>
              </span>
              <button
                ref={removeRef}
                type="button"
                className="grid size-[30px] shrink-0 cursor-pointer appearance-none place-items-center rounded-full border-0 bg-transparent p-0 text-[color:light-dark(#5b6472,#9aa3ae)] touch-manipulation [transition:background-color_.2s_ease,color_.2s_ease] [&:hover]:bg-[color:light-dark(#f0f2f5,#1b1e23)] [&:hover]:text-[color:light-dark(#14181e,#f2f4f6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f97316]"
                onClick={remove}
                aria-label={`Remove ${file.name}`}
              >
                <MorphIcon icon={X} size={16} strokeWidth={2.2} />
              </button>
            </div>
            <div
              className="relative h-[6px] overflow-hidden rounded-full bg-[color:light-dark(#eef0f3,#20242a)]"
              role="progressbar"
              aria-label={`Uploading ${file.name}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
            >
              <span
                className="absolute inset-y-0 left-0 rounded-[inherit] bg-[#f97316] [transition:width_.12s_linear] motion-reduce:[transition:none]"
                style={{ width: `${progress}%` }}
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
          {file ? (done ? `${file.name} uploaded` : `Uploading ${file.name}`) : ""}
        </span>
      </div>
    </>
  );
}
