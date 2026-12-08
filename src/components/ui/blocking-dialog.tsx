"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

interface BlockingDialogProps {
  title: string;
  body: string;
  /** The only way forward. Escape does not dismiss the dialog. */
  action: ReactNode;
}

export function BlockingDialog({ title, body, action }: BlockingDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => event.preventDefault()}
      className="m-auto w-[min(520px,calc(100%-2rem))] rounded-lg border-2 border-fg bg-surface p-8 text-fg backdrop:bg-black/70"
    >
      <h2 id={titleId} className="type-heading text-h1">
        {title}
      </h2>
      <p className="mt-4 mb-4 text-fg-secondary">{body}</p>
      <div className="flex flex-col sm:items-start">{action}</div>
    </dialog>
  );
}
