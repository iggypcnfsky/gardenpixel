"use client";

import React, { PropsWithChildren, useCallback, useEffect, useRef, useState } from "react";

type FloatingPanelProps = PropsWithChildren<{
  title: string;
  initial: { x: number; y: number; width: number; height: number };
  minSize?: { width: number; height: number };
  className?: string;
  contentClassName?: string;
  icon?: React.ReactNode;
}>;

export default function FloatingPanel({
  title,
  initial,
  minSize = { width: 200, height: 160 },
  className = "",
  contentClassName = "",
  icon,
  children,
}: FloatingPanelProps) {
  const [position, setPosition] = useState({ x: initial.x, y: initial.y });
  const [size, setSize] = useState({ width: initial.width, height: initial.height });
  const draggingRef = useRef<{ offsetX: number; offsetY: number } | null>(null);
  const resizingRef = useRef<{ startX: number; startY: number; startW: number; startH: number } | null>(null);

  useEffect(() => {
    setPosition({ x: initial.x, y: initial.y });
    setSize({ width: initial.width, height: initial.height });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial.x, initial.y, initial.width, initial.height]);

  const onPointerMove = useCallback((e: PointerEvent) => {
    if (draggingRef.current) {
      const { offsetX, offsetY } = draggingRef.current;
      setPosition({ x: e.clientX - offsetX, y: e.clientY - offsetY });
    } else if (resizingRef.current) {
      const { startX, startY, startW, startH } = resizingRef.current;
      const nextW = Math.max(minSize.width, startW + (e.clientX - startX));
      const nextH = Math.max(minSize.height, startH + (e.clientY - startY));
      setSize({ width: nextW, height: nextH });
    }
  }, [minSize.height, minSize.width]);

  const onPointerUp = useCallback(() => {
    draggingRef.current = null;
    resizingRef.current = null;
  }, []);

  useEffect(() => {
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [onPointerMove, onPointerUp]);

  return (
    <div
      className={[
        "fixed z-40 bg-background/90 backdrop-blur rounded-xl border shadow-lg select-none",
        className,
      ].join(" ")}
      style={{ left: position.x, top: position.y, width: size.width, height: size.height }}
    >
      <div
        className="h-9 px-3 flex items-center justify-between border-b cursor-move rounded-t-xl"
        onPointerDown={(e) => {
          const rect = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
          draggingRef.current = { offsetX: e.clientX - rect.left, offsetY: e.clientY - rect.top };
        }}
      >
        <div className="text-sm font-semibold opacity-80 truncate pr-3 flex items-center gap-2">
          {icon ? <span className="inline-flex items-center opacity-80">{icon}</span> : null}
          <span>{title}</span>
        </div>
        <div className="text-xs opacity-60">Drag</div>
      </div>
      <div className={["w-full h-[calc(100%-2.25rem)] overflow-auto p-3", contentClassName].join(" ")}>{children}</div>
      <div
        className="absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 opacity-50 cursor-nwse-resize"
        onPointerDown={(e) => {
          const rect = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
          resizingRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            startW: rect.width,
            startH: rect.height,
          };
          e.stopPropagation();
        }}
        title="Resize"
      />
    </div>
  );
}


