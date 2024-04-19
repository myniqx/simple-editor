import { useEditorContext } from "../Common/EditorProvider";
import { Colors } from "../Constants/Colors";

export const SEMenu = () => {
  const { viewPort } = useEditorContext();
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        height: "100%",
        width: "100%",
        overflow: "hidden",
        background: Colors.gray[700],
        borderColor: Colors.gray[600],
        color: Colors.white,
        alignItems: "center",
        justifyContent: "start",
        padding: "4px",
      }}
    >
      <p>Simple Editor Menu</p>
      <p>
        View Port: {viewPort.x}, {viewPort.y}, {viewPort.w}, {viewPort.h}
      </p>
    </div>
  );
};
