# Simple Editor

`SimpleEditor` is a generic layout-editor infrastructure where developers define and register their own shape/component sets. It is not a finished product — it's a tool for building an editor (e.g. a Vercel OG-image-style editor).

## Architecture and Flow

```
EditorProvider          → element list, selection, drag state
  └─ SEMenu             → shape-add buttons + export buttons
  └─ SEViewport         → pan/zoom canvas (independent, unaware of the editor)
       └─ SECanvas      → renders the element list
            └─ SEElementRenderer → wraps a single element with selection/drag behavior
  └─ SEProps            → property panel for the selected element (auto-generated from schema)
```

Flow summary:
1. `registerDefaultShapes()` / `registerDefaultControls()` register the default definitions into `ShapeRegistry` and `ControlRegistry` at module load.
2. The "+ Shape" buttons in `SEMenu` call `addElement(type)`, which adds a new `SEElement` to `EditorProvider` (id, type, position, size, props — generated from the `ShapeRegistry` definition).
3. `SECanvas` renders the `elements` list via `SEElementRenderer`; each renderer uses the component registered as `ShapeRegistry.get(type).render`.
4. Clicking an element selects it (`selectedId`); dragging it updates its position via `moveElement` and sets the `isDraggingElement` flag to true (this flag prevents `SEViewport` from panning/zooming while an element is being dragged).
5. `SEProps` reads the selected element's `propsSchema`, looks up the matching control in `ControlRegistry` for each field, and auto-generates the form; changes are written back via `updateElement`.
6. The export buttons in `SEMenu` convert the current element list into an SVG string or OG-params JSON.

## Registry/Factory Systems

The system is built on two independent registries — both extensible by the developer:

### ShapeRegistry — shape/component definitions

```ts
ShapeRegistry.register<TProps>({
  type: "rectangle",          // unique type key
  label: "Rectangle",         // name shown in the menu
  defaultSize: { w: 120, h: 80 },
  defaultProps: { fill: "#f97316", borderRadius: 0 },
  propsSchema: [              // fields the property panel will auto-generate
    { key: "fill", label: "Fill", control: "color" },
    { key: "borderRadius", label: "Border Radius", control: "number", controlOptions: { min: 0 } },
  ],
  render: ({ element }) => <div style={{ background: element.props.fill, ... }} />,
});
```

The `text`, `rectangle`, and `image` shapes are registered by default (`src/SEditor/Shapes/`). To add a new shape, just call `ShapeRegistry.register(...)` — it will automatically appear in the menu and render on the canvas.

### ControlRegistry — property panel inputs

Each field's `control` value in `propsSchema` corresponds to an input component registered in `ControlRegistry`:

```ts
ControlRegistry.register<TValue>({
  name: "color",                                   // matches propsSchema.control
  render: ({ value, onChange, options }) => <input type="color" ... />,
});
```

Default controls: `text`, `number`, `color`, `select` (`src/SEditor/Registry/defaultControls.tsx`). Registering a new control for a new prop type (e.g. a slider, file picker, color palette) makes it automatically available in the property panel of every shape — just reference it via `control: "<new-name>"` in the `propsSchema`.

## Element Model

```ts
type SEElement<TProps> = {
  id: string;
  type: string;        // ShapeRegistry key
  position: { x: number; y: number };
  size: { w: number; h: number };
  props: TProps;       // shape-specific properties
};
```

## Export

Two formats are supported with equal priority (`src/SEditor/Export/`):

- **SVG** (`exportSvg`) — converts the element list into an SVG string.
- **OG Params** (`exportOgParams`) — converts the element list into a flat JSON structure of `{ type, x, y, width, height, props }` (e.g. for feeding into parameter-based render systems like the Vercel OG image API).

## SEViewport (Pan/Zoom Canvas)

`SEViewport` is a pan/zoom/scroll component that is independent of the editor state and can also be used standalone. It can be customized via `options` and `styles` props; the main options are:

| Option | Description |
|---|---|
| `width`, `height` | Canvas size |
| `offsetX`, `offsetY`, `scale` | Initial pan/zoom state |
| `scaleMin`, `scaleMax`, `scaleFactor`, `scaleOptions` | Zoom limits and steps |
| `gridSize`, `showGrid` | Background grid (uses the same scale/offset transform as the canvas) |
| `panStep`, `canDrag`, `canPinch` | Pan/pinch behavior |
| `transitionDuration`, `fitOnInit` | Animation and initial-load behavior |
| `padding`, `scrollbarsWidth` | Layout/scrollbar settings |

When used inside `EditorProvider`, `SEViewport` automatically disables pan/zoom while an element is being dragged (`isDraggingElement` is true) — so moving an element and panning the canvas never interfere with each other.
