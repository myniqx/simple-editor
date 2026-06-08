import { useEditorContext } from "../Common/EditorProvider";
import { ShapeRegistry } from "../Registry/ShapeRegistry";
import { ControlRegistry } from "../Registry/ControlRegistry";
import { Colors } from "../Constants/Colors";

export const SEProps = () => {
  const { elements, selectedId, updateElement, removeElement } = useEditorContext();
  const element = elements.find((item) => item.id === selectedId);

  if (!element) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          width: "100%",
          background: Colors.gray[700],
          color: Colors.gray[400],
          padding: 8,
        }}
      >
        <p style={{ margin: 0, fontSize: 12 }}>Select an element to edit its properties.</p>
      </div>
    );
  }

  const definition = ShapeRegistry.get(element.type);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width: "100%",
        background: Colors.gray[700],
        color: Colors.white,
        padding: 8,
        gap: 8,
        overflow: "auto",
      }}
    >
      <p style={{ margin: 0, fontWeight: "bold", fontSize: 13 }}>
        {definition?.label ?? element.type}
      </p>

      {definition?.propsSchema.map((field) => {
        const control = ControlRegistry.get(field.control);
        if (!control) return null;
        const ControlComponent = control.render;
        const value = (element.props as Record<string, unknown>)[field.key] ?? field.defaultValue;

        return (
          <label key={field.key} style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 12 }}>
            {field.label}
            <ControlComponent
              value={value}
              options={field.controlOptions}
              onChange={(newValue) =>
                updateElement(element.id, {
                  props: { ...(element.props as Record<string, unknown>), [field.key]: newValue },
                })
              }
            />
          </label>
        );
      })}

      <button
        onClick={() => removeElement(element.id)}
        style={{
          marginTop: 8,
          border: 0,
          borderRadius: 4,
          padding: "4px 10px",
          background: Colors.red[700],
          color: Colors.white,
          fontSize: 12,
          cursor: "pointer",
        }}
      >
        Remove
      </button>
    </div>
  );
};
