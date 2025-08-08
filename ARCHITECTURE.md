## GardenPixel Architecture

### Overview
GardenPixel is a Next.js (App Router) application that provides a pixel-style garden planning experience:
- **Full-screen pixel grid canvas** for painting the garden.
- **Floating left sidebar** with selectable plant brushes.
- **Floating bottom chat** dock for an AI assistant (UI stub for now).

### Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript, React 19
- **Styling**: Tailwind CSS v4

### Key UI Components
- `PixelCanvas`: Full-screen drawing surface that renders a grid and painted cells.
  - Maintains painted cells as a sparse map keyed by `"x,y"` → `brushId`.
  - Computes grid dimensions from the viewport and a fixed `cellSize`.
  - Supports click-and-drag painting with the currently selected brush.
- `BrushSidebar`: Floating, left-aligned palette of plant brushes.
  - Emits `onSelect` to change the active brush.
- `ChatDock`: Floating, bottom dock with an input for chatting (placeholder UX; no backend calls yet).

### Data Model (UI State)
- **Brush**: `{ id: string; label: string; color: string }`
- **Painted Cells**: `Map<string, string>` where key is `"x,y"` and value is `brushId`.
- **Active Brush**: `string` (brushId) managed in the page and passed down to `PixelCanvas`.

### Rendering Strategy
- The grid is rendered to a single `<canvas>` using `fillRect` per painted cell.
- Grid lines are drawn lightly to aid alignment without overwhelming the view.
- On resize, the canvas recalculates grid dimensions and re-renders existing painted cells from the map so work is preserved.

### File Layout
- `src/app/page.tsx`: Composes the main experience (canvas + sidebar + chat).
- `src/app/components/PixelCanvas.tsx`: Canvas painter logic.
- `src/app/components/BrushSidebar.tsx`: Brush selection UI.
- `src/app/components/ChatDock.tsx`: Chat input dock UI (stub).

### Future Enhancements
- Persist designs (e.g., localStorage or backend).
- Brush sizes, eraser, and multi-tile stamps (e.g., beds, trees with canopy).
- Companion plant suggestions and contextual hints.
- Real AI chat integration and tool actions (e.g., apply recommended changes).


