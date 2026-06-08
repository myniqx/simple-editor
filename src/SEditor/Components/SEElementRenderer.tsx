import { FC, useEffect } from "react";
import { SEElement } from "../Common/type";
import { ShapeRegistry } from "../Registry/ShapeRegistry";
import { useEditorContext } from "../Common/EditorProvider";
import { Colors } from "../Constants/Colors";

type SEElementRendererProps = {
  element: SEElement;
};

export const SEElementRenderer: FC<SEElementRendererProps> = ({ element }) => {
  const { selectedId, selectElement, moveElement, setIsDraggingElement } = useEditorContext();
  const definition = ShapeRegistry.get(element.type);
  const isSelected = selectedId === element.id;

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.stopPropagation();
    selectElement(element.id);
    setIsDraggingElement(true);

    const startX = event.clientX;
    const startY = event.clientY;
    const startPosition = { ...element.position };

    const onMove = (moveEvent: PointerEvent) => {
      moveElement(element.id, {
        x: startPosition.x + (moveEvent.clientX - startX),
        y: startPosition.y + (moveEvent.clientY - startY),
      });
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setIsDraggingElement(false);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  useEffect(() => {
    if (!definition) {
      // eslint-disable-next-line no-console
      console.warn(`SEElementRenderer: no shape registered for type "${element.type}"`);
    }
  }, [definition, element.type]);

  if (!definition) return null;

  const ShapeComponent = definition.render;

  return (
    <div
      onPointerDown={onPointerDown}
      style={{
        position: "absolute",
        left: element.position.x,
        top: element.position.y,
        width: element.size.w,
        height: element.size.h,
        outline: isSelected ? `2px solid ${Colors.primary[500]}` : "none",
        outlineOffset: 2,
        cursor: "move",
        userSelect: "none",
      }}
    >
      <ShapeComponent element={element} />
    </div>
  );
};
