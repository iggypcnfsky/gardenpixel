"use client";

import React, { useMemo, useState } from "react";
import PixelCanvas from "./components/PixelCanvas";
import BrushSidebar, { Brush } from "./components/BrushSidebar";
import ChatDock from "./components/ChatDock";
import ToolbarPanel from "./components/ToolbarPanel";

export default function Home() {
  const plantBrushes = useMemo<Brush[]>(
    () => [
      // Veggies
      { id: "tomato", label: "Tomato", color: "#d32f2f", emoji: "🍅" },
      { id: "cucumber", label: "Cucumber", color: "#66bb6a", emoji: "🥒" },
      { id: "carrot", label: "Carrot", color: "#ef6c00", emoji: "🥕" },
      { id: "lettuce", label: "Lettuce", color: "#7cb342", emoji: "🥬" },
      { id: "pepper", label: "Pepper", color: "#c62828", emoji: "🌶️" },
      // Flowers
      { id: "rose", label: "Rose", color: "#e57373", emoji: "🌹" },
      { id: "lavender", label: "Lavender", color: "#9575cd", emoji: "💜" },
      { id: "sunflower", label: "Sunflower", color: "#fbc02d", emoji: "🌻" },
      { id: "tulip", label: "Tulip", color: "#f06292", emoji: "🌷" },
      { id: "hydrangea", label: "Hydrangea", color: "#64b5f6", emoji: "🟦" },
      // Trees/Shrubs
      { id: "oak", label: "Oak", color: "#2e7d32", emoji: "🌳" },
      { id: "maple", label: "Maple", color: "#388e3c", emoji: "🍁" },
      { id: "boxwood", label: "Boxwood", color: "#4caf50", emoji: "🌿" },
    ],
    []
  );

  const elementBrushes = useMemo<Brush[]>(
    () => [
      { id: "path", label: "Stone Path", color: "#8d8d8d", emoji: "🪨" },
      { id: "fence", label: "Fence", color: "#bdbdbd", emoji: "🚧" },
      { id: "bench", label: "Bench", color: "#8d6e63", emoji: "🪑" },
      { id: "pond", label: "Pond", color: "#2196f3", emoji: "💧" },
      { id: "light", label: "Garden Light", color: "#ffd54f", emoji: "💡" },
    ],
    []
  );

  const allBrushes = useMemo(() => [...plantBrushes, ...elementBrushes], [plantBrushes, elementBrushes]);

  const [activeBrushId, setActiveBrushId] = useState<string>(plantBrushes[0].id);
  const [activeTool, setActiveTool] = useState<"brush" | "erase" | "select">("brush");

  const brushIdToColor = useMemo(() => {
    const map: Record<string, string> = {};
    for (const b of allBrushes) map[b.id] = b.color;
    return map;
  }, [allBrushes]);

  const brushIdToEmoji = useMemo(() => {
    const map: Record<string, string | undefined> = {};
    for (const b of allBrushes) map[b.id] = b.emoji;
    return map;
  }, [allBrushes]);

  return (
    <div className="relative min-h-screen">
      <PixelCanvas
        activeBrushId={activeBrushId}
        brushIdToColor={brushIdToColor}
        brushIdToEmoji={brushIdToEmoji}
        activeTool={activeTool}
      />

      <BrushSidebar
        title="Plants"
        side="left"
        variant="grid"
        brushes={plantBrushes}
        activeBrushId={activeBrushId}
        onSelect={setActiveBrushId}
      />

      <BrushSidebar
        title="Elements"
        side="right"
        variant="list"
        brushes={elementBrushes}
        activeBrushId={activeBrushId}
        onSelect={setActiveBrushId}
      />

      <ChatDock />

      <ToolbarPanel activeTool={activeTool} onChangeTool={setActiveTool} />
    </div>
  );
}
