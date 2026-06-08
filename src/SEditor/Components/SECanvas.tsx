import { FC } from "react";
import { useEditorContext } from "../Common/EditorProvider";
import { SEElementRenderer } from "./SEElementRenderer";

export const SECanvas: FC = () => {
  const { elements, selectElement } = useEditorContext();

  return (
    <div
      onPointerDown={() => selectElement(null)}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
      }}
    >
      {elements.map((element) => (
        <SEElementRenderer key={element.id} element={element} />
      ))}
    </div>
  );
};
