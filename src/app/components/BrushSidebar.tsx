"use client";

import React from "react";
import FloatingPanel from "./FloatingPanel";
import { Sprout, Hammer } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export type Brush = {
  id: string;
  label: string;
  color: string;
  emoji?: string;
};

type BrushSidebarProps = {
  brushes: Brush[];
  activeBrushId: string;
  onSelect: (id: string) => void;
  title?: string;
  className?: string;
  variant?: "list" | "grid";
  side?: "left" | "right";
  initialSize?: { width: number; height: number };
};

export default function BrushSidebar({
  brushes,
  activeBrushId,
  onSelect,
  title = "Library",
  className = "",
  variant = "list",
  side = "left",
  initialSize = { width: 220, height: 380 },
}: BrushSidebarProps) {
  const [initialPanel, setInitialPanel] = useState(() => ({
    x: 16,
    y: 100,
    width: initialSize.width,
    height: initialSize.height,
  }));
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const width = initialSize.width;
    const height = initialSize.height;
    const x = side === "left" ? 16 : Math.max(16, window.innerWidth - width - 16);
    const y = Math.max(16, Math.floor((window.innerHeight - height) / 2));
    setInitialPanel({ x, y, width, height });
    setIsReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [side, initialSize.width, initialSize.height]);

  const icon = useMemo(() => (title.toLowerCase().includes("plant") ? <Sprout size={16} /> : <Hammer size={16} />), [title]);

  return (
    <FloatingPanel
      title={title}
      icon={icon}
      initial={initialPanel}
      className={[className, isReady ? "" : "invisible"].join(" ")}
      minSize={{ width: 180, height: 240 }}
      contentClassName="pr-1"
    >
      {variant === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {brushes.map((brush) => {
            const isActive = brush.id === activeBrushId;
            return (
              <button
                key={brush.id}
                onClick={() => onSelect(brush.id)}
                className={[
                  "group flex flex-col items-center justify-center gap-2 rounded-md border px-3 py-3 text-center transition-colors",
                  isActive
                    ? "border-black/40 dark:border-white/40 bg-foreground/5"
                    : "border-black/10 dark:border-white/15 hover:bg-foreground/5",
                ].join(" ")}
                aria-pressed={isActive}
                title={brush.label}
              >
                {brush.emoji ? (
                  <span className="text-2xl leading-none">{brush.emoji}</span>
                ) : (
                  <span
                    className="inline-block w-7 h-7 rounded-sm border"
                    style={{ backgroundColor: brush.color }}
                  />
                )}
                <span className="text-xs leading-tight line-clamp-2">{brush.label}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {brushes.map((brush) => {
            const isActive = brush.id === activeBrushId;
            return (
              <button
                key={brush.id}
                onClick={() => onSelect(brush.id)}
                className={[
                  "group flex items-center gap-2 rounded-md border px-3 py-2 text-left transition-colors",
                  isActive
                    ? "border-black/40 dark:border-white/40 bg-foreground/5"
                    : "border-black/10 dark:border-white/15 hover:bg-foreground/5",
                ].join(" ")}
                aria-pressed={isActive}
                title={brush.label}
              >
                {brush.emoji ? (
                  <span className="text-lg leading-none">{brush.emoji}</span>
                ) : (
                  <span
                    className="inline-block w-5 h-5 rounded-sm border"
                    style={{ backgroundColor: brush.color }}
                  />
                )}
                <span className="text-sm">{brush.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </FloatingPanel>
  );
}


