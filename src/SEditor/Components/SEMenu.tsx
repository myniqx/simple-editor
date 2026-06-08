import { useState } from "react";
import { useEditorContext } from "../Common/EditorProvider";
import { ShapeRegistry } from "../Registry/ShapeRegistry";
import { Colors } from "../Constants/Colors";
import { exportSvg } from "../Export/exportSvg";
import { exportOgParams } from "../Export/exportOgParams";

const buttonStyle: React.CSSProperties = {
  border: 0,
  borderRadius: 4,
  padding: "4px 10px",
  background: Colors.gray[600],
  color: Colors.white,
  fontSize: 12,
  cursor: "pointer",
};

export const SEMenu = () => {
  const { elements, addElement, viewPort } = useEditorContext();
  const [exportOutput, setExportOutput] = useState<string | null>(null);

  const shapes = ShapeRegistry.getAll();

  const canvasSize = { w: viewPort.w || 800, h: viewPort.h || 600 };

  const handleExportSvg = () => setExportOutput(exportSvg(elements, canvasSize));
  const handleExportOg = () => setExportOutput(JSON.stringify(exportOgParams(elements), null, 2));

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        background: Colors.gray[700],
        color: Colors.white,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          padding: "4px 8px",
        }}
      >
        <p style={{ margin: 0, marginRight: 8 }}>Shapes:</p>
        {shapes.map((shape) => (
          <button key={shape.type} style={buttonStyle} onClick={() => addElement(shape.type)}>
            + {shape.label}
          </button>
        ))}

        <div style={{ flexGrow: 1 }} />

        <button style={buttonStyle} onClick={handleExportSvg}>Export SVG</button>
        <button style={buttonStyle} onClick={handleExportOg}>Export OG Params</button>
      </div>

      {exportOutput !== null && (
        <div style={{ padding: "0 8px 8px" }}>
          <textarea
            readOnly
            value={exportOutput}
            style={{
              width: "100%",
              height: 140,
              boxSizing: "border-box",
              background: Colors.gray[800],
              color: Colors.white,
              border: `1px solid ${Colors.gray[600]}`,
              borderRadius: 4,
              fontFamily: "monospace",
              fontSize: 11,
              resize: "vertical",
            }}
          />
        </div>
      )}
    </div>
  );
};
