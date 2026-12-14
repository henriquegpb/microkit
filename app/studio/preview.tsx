"use client";

import * as React from "react";
import { Component, useCallback, useImperativeHandle, useMemo, useState, type ComponentType, type ReactNode, type Ref } from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { createPortal } from "react-dom";
import * as morphicons from "morphicons/react";
import * as lucide from "lucide";
import { transform } from "sucrase";
import type { TriggerKind } from "./blocks";

/*
 * The preview runs the exported file itself. The TSX is compiled in the
 * browser and its imports are answered with the same packages the reader
 * installs, so nothing in the Studio imitates the component: if the preview
 * works, the copied code works. The one difference is `__trace` calls, which
 * report the running blocks so the canvas can light them up.
 *
 * It renders inside a shadow root with only the generated stylesheet, so the
 * site's own CSS cannot help or hurt it. `color-scheme` still inherits through
 * the boundary, which is what drives the component's `light-dark()` colors.
 */

export type Trace = (laneId: string, stepIds: string[] | null) => void;
export type PreviewHandle = { trigger: (kind: TriggerKind, holdMs?: number) => void };

const MODULES: Record<string, unknown> = {
  react: React,
  "react/jsx-runtime": jsxRuntime,
  "morphicons/react": morphicons,
  lucide,
  "./styles.css": {},
};

function compile(code: string, name: string, trace: Trace): ComponentType | Error {
  try {
    const output = transform(code, {
      transforms: ["typescript", "jsx", "imports"],
      jsxRuntime: "automatic",
      production: true,
    }).code;
    const loaded = { exports: {} as Record<string, unknown> };
    const require = (id: string) => {
      if (id in MODULES) return MODULES[id];
      throw new Error(`The preview cannot import “${id}”.`);
    };
    new Function("require", "module", "exports", "__trace", output)(require, loaded, loaded.exports, trace);
    const exported = loaded.exports[name];
    return typeof exported === "function" ? (exported as ComponentType) : new Error(`No export named ${name}.`);
  } catch (error) {
    return error instanceof Error ? error : new Error(String(error));
  }
}

class Boundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) return <p className="stage-error">{this.state.error.message}</p>;
    return this.props.children;
  }
}

/* The compiled component arrives as a prop: it changes only when the code does. */
function Run({ component: Compiled }: { component: ComponentType }) {
  return <Compiled />;
}

const HOST_CSS = `:host{display:grid;place-items:center;height:100%}.stage-error{max-width:280px;margin:0;color:#ef4444;font:12px/1.5 ui-monospace,monospace;text-align:center}`;

const pointer = (type: string, init: PointerEventInit = {}) =>
  new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerId: 1, pointerType: "mouse", isPrimary: true, ...init });

export function Preview({
  code, css, name, scheme, replay, trace, handle,
}: {
  code: string;
  css: string;
  name: string;
  scheme: "light" | "dark";
  replay: number;
  trace: Trace;
  handle?: Ref<PreviewHandle>;
}) {
  const [root, setRoot] = useState<ShadowRoot | null>(null);
  const attach = useCallback((host: HTMLDivElement | null) => {
    if (host) setRoot(host.shadowRoot ?? host.attachShadow({ mode: "open" }));
  }, []);
  const Built = useMemo(() => compile(code, name, trace), [code, name, trace]);

  /* Playing a lane from the canvas sends the same events a person would. */
  useImperativeHandle(handle, () => ({
    trigger(kind, holdMs = 900) {
      const button = root?.querySelector("button");
      if (!button) return;
      const box = button.getBoundingClientRect();
      const at = { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 };
      switch (kind) {
        case "click": button.click(); break;
        case "hover": button.dispatchEvent(pointer("pointerover", at)); break;
        case "leave": button.dispatchEvent(pointer("pointerout", at)); break;
        case "press": button.dispatchEvent(pointer("pointerdown", { ...at, button: 0, buttons: 1 })); break;
        case "release": button.dispatchEvent(pointer("pointerup", { ...at, button: 0 })); break;
        case "hold":
          button.dispatchEvent(pointer("pointerdown", { ...at, button: 0, buttons: 1 }));
          window.setTimeout(() => button.dispatchEvent(pointer("pointerup", { ...at, button: 0 })), holdMs + 80);
          break;
        case "load": break;
      }
    },
  }), [root]);

  return (
    <div ref={attach} className="st-stage-host" style={{ colorScheme: scheme }}>
      {root &&
        createPortal(
          <>
            <style>{HOST_CSS + css}</style>
            {Built instanceof Error ? (
              <p className="stage-error">{Built.message}</p>
            ) : (
              <Boundary key={`${code}${replay}`}>
                <Run component={Built} />
              </Boundary>
            )}
          </>,
          root,
        )}
    </div>
  );
}
