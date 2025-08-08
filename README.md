## GardenPixel

GardenPixel is a pixel-style garden planning app. Paint plants and elements on a full-screen grid, choose brushes from floating sidebars, switch tools from a floating toolbar with icons, and chat with a (stub) assistant.

### Features
- **Full-screen pixel grid canvas** with light grid lines and high-DPI rendering
- **Plant and element brushes** in floating sidebars (left/right) with emoji/color previews
- **Floating toolbar with icons** for Brush, Eraser, and Select/Move tools
- **Click-and-drag painting** with the active brush; eraser removes cells
- **Selection/Move tool** with marquee selection, ghost preview, click-to-deselect
- **Floating chat dock** (UI only for now)

### Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript, React 19
- **Styling**: Tailwind CSS v4
- **Icons**: `lucide-react`

## Getting Started

### Prerequisites
- Node.js 18+ (LTS recommended)
- npm (or pnpm/yarn/bun)

### Install
```bash
npm install
```

### Run (development)
```bash
npm run dev
```

### Build
```bash
npm run build
```

### Start (production)
```bash
npm run start
```

### Lint
```bash
npm run lint
```

## Project Structure
```
gardenpixel/
  ARCHITECTURE.md
  src/
    app/
      components/
        BrushSidebar.tsx
        ChatDock.tsx
        FloatingPanel.tsx
        PixelCanvas.tsx
        ToolbarPanel.tsx
      lib/
        utils.ts
      globals.css
      layout.tsx
      page.tsx
  public/
    *.svg
  next.config.ts
  package.json
  tsconfig.json
```

### Key Files
- `src/app/page.tsx`: Composes the main experience (canvas + sidebars + toolbar + chat), defines brushes and active tool/brush state.
- `src/app/components/PixelCanvas.tsx`: Canvas rendering and interactions (paint, erase, select/move, ghost preview, resizing, DPR handling).
- `src/app/components/BrushSidebar.tsx`: Floating, draggable panels for brush selection (grid or list layouts, left/right placement).
- `src/app/components/ToolbarPanel.tsx`: Floating toolbar with Brush, Eraser, and Select tools, now with a header icon.
- `src/app/components/FloatingPanel.tsx`: Reusable draggable/resizable panel shell used by sidebars, toolbar, and chat dock.
- `src/app/components/ChatDock.tsx`: Floating chat UI (no backend calls).
- `ARCHITECTURE.md`: In-depth overview of the rendering strategy, data model, and components.

## Architecture (summary)
- **State model**
  - Brush: `{ id: string; label: string; color: string; emoji?: string }`
  - Painted cells: `Map<string, string>` mapping `"x,y"` → `brushId`
  - Active brush and tool stored in `page.tsx` and passed to `PixelCanvas`
- **Rendering**
  - A single `<canvas>` draws painted cells and light grid lines; resizes with viewport; high-DPI via device pixel ratio transform
- **Interaction**
  - Painting and erasing update the sparse cell map
  - Selection draws a dashed rectangle, computes membership from painted cells, and supports moving with a ghost preview

See `ARCHITECTURE.md` for full details.

## Usage

### Brushes
- Use the left/right floating sidebars to pick a brush. Items show emoji or a color swatch.
- You can extend the brush catalogs by editing arrays in `src/app/page.tsx`.

### Tools (Toolbar)
- **Brush**: Paint cells with the active brush. Click or click-and-drag.
- **Eraser**: Remove painted cells. Click or click-and-drag.
- **Select/Move**:
  - Click a cell to start a selection; drag to create a marquee.
  - Release to select all painted cells within the box.
  - Click inside an existing selection and drag to move it. A semi-transparent preview follows the cursor.
  - Release to apply the move; the selection updates to the moved cells.
  - Click inside the selection without moving to deselect.
  - Click on empty space to clear selection if nothing is captured.

### Canvas
- Grid size adapts to the viewport.
- Existing painted cells persist through resize by redrawing from the sparse map.

### Configuration
- Cell size is configurable via the `cellSize` prop on `PixelCanvas` (default `20`).
- Icons come from `lucide-react` and can be swapped/extended in `ToolbarPanel.tsx` and other panels.

## Extending
- **Add brushes**: Edit `plantBrushes`/`elementBrushes` in `src/app/page.tsx`.
- **Persist designs**: Add localStorage or a backend. The canonical state is the `Map<string,string>` of painted cells in `PixelCanvas`.
- **New tools**: Extend the `Tool` union in `ToolbarPanel.tsx`/`page.tsx`, and add handling in `PixelCanvas.tsx`.
- **Styling**: Tailwind v4 is configured; adjust tokens and classes in `globals.css` and components.

## Scripts
- **dev**: `next dev --turbopack`
- **build**: `next build`
- **start**: `next start`
- **lint**: `next lint`

## Notes
- The chat dock is UI-only and does not call any backend services yet.
- No server-side persistence is implemented; all state is in-memory on the client.

## License
This project is provided as-is without a specified license. Add a license if you plan to distribute.
