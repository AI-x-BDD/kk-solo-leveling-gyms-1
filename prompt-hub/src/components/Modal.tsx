"use client";

import { useEffect, useRef, type ReactNode } from "react";

type ModalProps = {
  label: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
};

/** 以原生 <dialog> 實作的對話框：內建 Esc 關閉、焦點管理與背景遮罩。 */
export function Modal({ label, onClose, children, className = "" }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        // 點到 dialog 本身（背景遮罩）才關閉
        if (e.target === ref.current) ref.current?.close();
      }}
    >
      <div className="modal-body">{children}</div>
    </dialog>
  );
}
