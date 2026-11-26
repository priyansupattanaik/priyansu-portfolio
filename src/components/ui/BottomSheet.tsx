"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { triggerHaptic } from "@/lib/haptics";

type Props = {
  open: boolean;
  onClose: () => void;
  titleId?: string;
  ariaLabel?: string;
  className?: string;
  children: ReactNode;
};

export function BottomSheet({ open, onClose, titleId, ariaLabel, className = "", children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dragY = useRef(0);
  const startY = useRef(0);
  const startTime = useRef(0);
  const pointer = useRef<number | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) {
        dialog.style.transform = "";
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      dialog.style.transform = "";
      dialog.removeAttribute("data-dragging");
      pointer.current = null;
      if (open) onClose();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [open, onClose]);

  // Fallback light-dismiss for browsers without <dialog closedby="any"> (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    let pressedOutside = false;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) {
        triggerHaptic(8);
        dialog.close();
      }
      pressedOutside = false;
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const onHandlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointer.current !== null || !e.isPrimary || e.button !== 0) return;
    if (window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)").matches) return;
    if ((e.target as HTMLElement).closest("button")) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    pointer.current = e.pointerId;
    startY.current = e.clientY;
    startTime.current = performance.now();
    dragY.current = 0;
    dialog.dataset.dragging = "true";
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onHandlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointer.current !== e.pointerId) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const dy = Math.max(0, e.clientY - startY.current);
    dragY.current = dy;
    dialog.style.transform = `translate3d(0, ${dy}px, 0)`;
  };

  const onHandlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null;
    const dialog = dialogRef.current;
    if (!dialog) return;
    delete dialog.dataset.dragging;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const elapsed = Math.max(1, performance.now() - startTime.current);
    const velocity = dragY.current / elapsed;
    dialog.style.transform = "";
    if (e.type === "pointerup" && (dragY.current > 90 || (dragY.current > 28 && velocity > 0.45))) {
      triggerHaptic(8);
      dialog.close();
    }
    dragY.current = 0;
  };

  return (
    <dialog
      ref={dialogRef}
      className={`bottom-sheet ${className}`.trim()}
      aria-labelledby={titleId}
      aria-label={titleId ? undefined : ariaLabel}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div
        className="bottom-sheet-handle-bar"
        onPointerDown={onHandlePointerDown}
        onPointerMove={onHandlePointerMove}
        onPointerUp={onHandlePointerEnd}
        onPointerCancel={onHandlePointerEnd}
        onLostPointerCapture={onHandlePointerEnd}
      >
        <span className="bottom-sheet-handle" aria-hidden="true" />
        <button
          type="button"
          className="bottom-sheet-close"
          aria-label="Close"
          onClick={() => {
            triggerHaptic(8);
            dialogRef.current?.close();
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="bottom-sheet-body">{children}</div>
    </dialog>
  );
}
