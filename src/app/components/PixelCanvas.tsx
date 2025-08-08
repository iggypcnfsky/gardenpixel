"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

type PixelCanvasProps = {
  cellSize?: number;
  activeBrushId: string;
  brushIdToColor: Record<string, string>;
  brushIdToEmoji?: Record<string, string | undefined>;
  activeTool?: "brush" | "erase" | "select";
};

export default function PixelCanvas({
  cellSize = 20,
  activeBrushId,
  brushIdToColor,
  brushIdToEmoji = {},
  activeTool = "brush",
}: PixelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isPointerDown, setIsPointerDown] = useState(false);

  // Sparse map: "x,y" -> brushId
  const [paintedCells, setPaintedCells] = useState<Map<string, string>>(
    () => new Map()
  );

  const [gridSize, setGridSize] = useState({ cols: 0, rows: 0 });

  const dpr = useMemo(() => (typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1), []);

  // Selection state for select/move tool
  const [selectionStart, setSelectionStart] = useState<{ x: number; y: number } | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<{ x: number; y: number } | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [draggingSelection, setDraggingSelection] = useState(false);
  const [pendingSelectionDrag, setPendingSelectionDrag] = useState(false);
  const [dragStartCell, setDragStartCell] = useState<{ x: number; y: number } | null>(null);
  const [selectionOffset, setSelectionOffset] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  useEffect(() => {
    function handleResize() {
      if (!containerRef.current || !canvasRef.current) return;
      const { clientWidth, clientHeight } = containerRef.current;
      const cols = Math.floor(clientWidth / cellSize);
      const rows = Math.floor(clientHeight / cellSize);
      setGridSize({ cols, rows });

      const canvas = canvasRef.current;
      canvas.width = Math.floor(clientWidth * dpr);
      canvas.height = Math.floor(clientHeight * dpr);
      canvas.style.width = `${clientWidth}px`;
      canvas.style.height = `${clientHeight}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [cellSize, dpr]);

  useEffect(() => {
    draw();
  }, [gridSize, paintedCells, brushIdToColor, brushIdToEmoji, selectionStart, selectionEnd, selectedKeys, selectionOffset, draggingSelection]);

  function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.save();
    ctx.strokeStyle = "rgba(127,127,127,0.2)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += cellSize) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += cellSize) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPainted(ctx: CanvasRenderingContext2D) {
    ctx.save();
    for (const [key, brushId] of paintedCells.entries()) {
      const [xStr, yStr] = key.split(",");
      const x = parseInt(xStr, 10);
      const y = parseInt(yStr, 10);
      const color = brushIdToColor[brushId] ?? "#4caf50";
      ctx.fillStyle = color;
      ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
      const emoji = brushIdToEmoji[brushId];
      if (emoji) {
        ctx.font = `${Math.floor(cellSize * 0.8)}px system-ui, Apple Color Emoji, Segoe UI Emoji`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(emoji, x * cellSize + cellSize / 2, y * cellSize + cellSize / 2);
      }
    }
    ctx.restore();
  }

  function draw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    ctx.clearRect(0, 0, width, height);
    drawPainted(ctx);
    drawGrid(ctx, width, height);

    // Draw selection overlay
    if (selectionBox()) {
      const { x1, y1, x2, y2 } = selectionBox()!;
      ctx.save();
      ctx.strokeStyle = "rgba(66, 133, 244, 0.9)";
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(x1 * cellSize + 0.5, y1 * cellSize + 0.5, (x2 - x1 + 1) * cellSize, (y2 - y1 + 1) * cellSize);
      ctx.restore();
    }

    // Ghost preview when dragging selection
    if (draggingSelection && selectedKeys.size > 0 && (selectionOffset.dx !== 0 || selectionOffset.dy !== 0)) {
      ctx.save();
      ctx.globalAlpha = 0.6;
      for (const key of selectedKeys) {
        const [xStr, yStr] = key.split(",");
        const x = parseInt(xStr, 10) + selectionOffset.dx;
        const y = parseInt(yStr, 10) + selectionOffset.dy;
        const brushId = paintedCells.get(key)!;
        const color = brushIdToColor[brushId] ?? "#4caf50";
        ctx.fillStyle = color;
        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
        const emoji = brushIdToEmoji[brushId];
        if (emoji) {
          ctx.font = `${Math.floor(cellSize * 0.8)}px system-ui, Apple Color Emoji, Segoe UI Emoji`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(emoji, x * cellSize + cellSize / 2, y * cellSize + cellSize / 2);
        }
      }
      ctx.restore();
    }
  }

  function pointerToCell(evt: React.PointerEvent<HTMLCanvasElement>) {
    const rect = evt.currentTarget.getBoundingClientRect();
    const x = Math.floor((evt.clientX - rect.left) / cellSize);
    const y = Math.floor((evt.clientY - rect.top) / cellSize);
    return { x, y };
  }

  function paintAt(evt: React.PointerEvent<HTMLCanvasElement>) {
    if (!activeBrushId) return;
    const { x, y } = pointerToCell(evt);
    const key = `${x},${y}`;
    setPaintedCells((prev) => {
      const next = new Map(prev);
      next.set(key, activeBrushId);
      return next;
    });
  }

  function eraseAt(evt: React.PointerEvent<HTMLCanvasElement>) {
    const { x, y } = pointerToCell(evt);
    const key = `${x},${y}`;
    setPaintedCells((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Map(prev);
      next.delete(key);
      return next;
    });
  }

  function selectionBox() {
    if (!selectionStart || !selectionEnd) return null;
    const x1 = Math.min(selectionStart.x, selectionEnd.x);
    const y1 = Math.min(selectionStart.y, selectionEnd.y);
    const x2 = Math.max(selectionStart.x, selectionEnd.x);
    const y2 = Math.max(selectionStart.y, selectionEnd.y);
    return { x1, y1, x2, y2 };
  }

  function computeSelectedKeys(box: { x1: number; y1: number; x2: number; y2: number }): Set<string> {
    const keys = new Set<string>();
    for (const key of paintedCells.keys()) {
      const [xStr, yStr] = key.split(",");
      const x = parseInt(xStr, 10);
      const y = parseInt(yStr, 10);
      if (x >= box.x1 && x <= box.x2 && y >= box.y1 && y <= box.y2) keys.add(key);
    }
    return keys;
  }

  return (
    <div ref={containerRef} className="fixed inset-0 z-10">
      <canvas
        ref={canvasRef}
        className="w-full h-full touch-none cursor-crosshair bg-[var(--background)]"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const cell = pointerToCell(e);
          if (activeTool === "brush") {
            setIsPointerDown(true);
            paintAt(e);
          } else if (activeTool === "erase") {
            setIsPointerDown(true);
            eraseAt(e);
          } else if (activeTool === "select") {
            const box = selectionBox();
            if (box && cell.x >= box.x1 && cell.x <= box.x2 && cell.y >= box.y1 && cell.y <= box.y2 && selectedKeys.size > 0) {
              // Prepare to possibly drag current selection; only start dragging on move
              setPendingSelectionDrag(true);
              setDragStartCell(cell);
              setSelectionOffset({ dx: 0, dy: 0 });
            } else {
              // Start new selection
              setSelectionStart(cell);
              setSelectionEnd(cell);
              setSelectedKeys(new Set());
              setPendingSelectionDrag(false);
              setDraggingSelection(false);
              setDragStartCell(null);
              setSelectionOffset({ dx: 0, dy: 0 });
            }
          }
        }}
        onPointerMove={(e) => {
          if (activeTool === "brush" && isPointerDown) {
            paintAt(e);
          } else if (activeTool === "erase" && isPointerDown) {
            eraseAt(e);
          } else if (activeTool === "select") {
            if ((pendingSelectionDrag || draggingSelection) && dragStartCell) {
              const { x, y } = pointerToCell(e);
              const dx = x - dragStartCell.x;
              const dy = y - dragStartCell.y;
              if (pendingSelectionDrag && (dx !== 0 || dy !== 0)) {
                setDraggingSelection(true);
                setPendingSelectionDrag(false);
              }
              if (draggingSelection) {
                setSelectionOffset({ dx, dy });
              }
            } else if (selectionStart) {
              setSelectionEnd(pointerToCell(e));
            }
          }
        }}
        onPointerUp={(e) => {
          if (activeTool === "select") {
            if (draggingSelection) {
              // Apply move
              const { dx, dy } = selectionOffset;
              if (dx !== 0 || dy !== 0) {
                setPaintedCells((prev) => {
                  const next = new Map(prev);
                  const movedKeys: Set<string> = new Set();
                  // Move selected cells
                  for (const key of selectedKeys) {
                    const brushId = prev.get(key);
                    if (!brushId) continue;
                    next.delete(key);
                    const [xStr, yStr] = key.split(",");
                    const x = parseInt(xStr, 10) + dx;
                    const y = parseInt(yStr, 10) + dy;
                    const newKey = `${x},${y}`;
                    next.set(newKey, brushId);
                    movedKeys.add(newKey);
                  }
                  // Update selection to moved keys
                  setSelectedKeys(movedKeys);
                  // Update selection box
                  const box = selectionBox();
                  if (box) {
                    setSelectionStart({ x: box.x1 + dx, y: box.y1 + dy });
                    setSelectionEnd({ x: box.x2 + dx, y: box.y2 + dy });
                  }
                  return next;
                });
              }
              setDraggingSelection(false);
              setDragStartCell(null);
              setSelectionOffset({ dx: 0, dy: 0 });
            } else if (pendingSelectionDrag) {
              // Click inside selection without movement -> deselect
              setPendingSelectionDrag(false);
              setDraggingSelection(false);
              setDragStartCell(null);
              setSelectionOffset({ dx: 0, dy: 0 });
              setSelectedKeys(new Set());
              setSelectionStart(null);
              setSelectionEnd(null);
            } else if (selectionStart && selectionEnd) {
              const box = selectionBox();
              if (box) {
                const keys = computeSelectedKeys(box);
                setSelectedKeys(keys);
                // If nothing is selected (e.g., click on empty space), clear selection box
                if (keys.size === 0) {
                  setSelectionStart(null);
                  setSelectionEnd(null);
                }
              }
            }
          }
          setIsPointerDown(false);
          e.currentTarget.releasePointerCapture(e.pointerId);
        }}
        onPointerCancel={() => setIsPointerDown(false)}
      />
    </div>
  );
}


