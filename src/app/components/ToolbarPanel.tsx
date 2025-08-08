"use client";

import React, { useEffect, useMemo, useState } from "react";
import FloatingPanel from "./FloatingPanel";
import { Brush, Eraser, Move3D, Wrench } from "lucide-react";

type Tool = "brush" | "erase" | "select";

type ToolbarPanelProps = {
  activeTool: Tool;
  onChangeTool: (tool: Tool) => void;
};

export default function ToolbarPanel({ activeTool, onChangeTool }: ToolbarPanelProps) {
  const [initialPanel, setInitialPanel] = useState({ x: 16, y: 16, width: 220, height: 100 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const width = 240;
    const height = 120;
    const x = Math.max(16, Math.floor((window.innerWidth - width) / 2));
    const y = 16;
    setInitialPanel({ x, y, width, height });
  }, []);

  const buttonBase = "flex items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors hover:bg-foreground/5";
  const activeCls = "border-black/40 dark:border-white/40 bg-foreground/5";
  const idleCls = "border-black/10 dark:border-white/15";

  return (
    <FloatingPanel title="Toolbar" icon={<Wrench size={16} />} initial={initialPanel} minSize={{ width: 200, height: 100 }}>
      <div className="grid grid-cols-3 gap-2">
        <button
          className={[buttonBase, activeTool === "brush" ? activeCls : idleCls].join(" ")}
          onClick={() => onChangeTool("brush")}
          title="Brush"
        >
          <Brush size={16} /> Brush
        </button>
        <button
          className={[buttonBase, activeTool === "erase" ? activeCls : idleCls].join(" ")}
          onClick={() => onChangeTool("erase")}
          title="Eraser"
        >
          <Eraser size={16} /> Eraser
        </button>
        <button
          className={[buttonBase, activeTool === "select" ? activeCls : idleCls].join(" ")}
          onClick={() => onChangeTool("select")}
          title="Select/Move"
        >
          <Move3D size={16} /> Select
        </button>
      </div>
    </FloatingPanel>
  );
}



