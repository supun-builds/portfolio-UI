"use client";

import { useRef } from "react";
import { cn } from "@/lib/cn";
import { ExternalIcon, XIcon } from "./icons";

interface ProjectViewProps {
  name: string;
  kind: string;
  /** button: a wide button with words. arrow: a small square one that makes its whole card clickable. */
  look: "button" | "arrow";
  /** Everything about the project. */
  children: React.ReactNode;
}

/** The button on a project card, and the large view it opens. */
export function ProjectView({ name, kind, look, children }: ProjectViewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={`View project: ${name}`}
        className={cn("btn", look === "button" ? "btn-primary min-w-44 justify-between px-5" : "card-open w-11 px-0")}
      >
        {look === "button" && "View project"} <ExternalIcon className="text-lg" />
      </button>
      <dialog
        ref={dialog}
        aria-label={name}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[min(68rem,calc(100vw-2rem))] max-w-none overflow-x-hidden overflow-y-auto card-frame text-cream"
      >
        <div className="flex items-start justify-between gap-4 p-2 pl-4 md:pl-6">
          <div className="min-w-0 py-2">
            <h3 className="card-title break-words md:text-4xl">{name}</h3>
            {kind && <p className="title-4 mt-1 text-gold">{kind}</p>}
          </div>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="btn w-11 shrink-0 px-0 text-xl hover:bg-raise focus-visible:-outline-offset-2"><XIcon /></button>
        </div>
        {children}
      </dialog>
    </>
  );
}
