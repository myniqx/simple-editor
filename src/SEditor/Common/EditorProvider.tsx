import { FC, PropsWithChildren, createContext, useContext, useState } from "react";
import { SEElement, SERect, SESize, SEVec } from "./type";
import { ShapeRegistry } from "../Registry/ShapeRegistry";

type ProviderData = {
  elements: SEElement[];
  selectedId: string | null;
  viewPort: SERect;
  setViewPort: (rect: SERect) => void;
  addElement: (type: string) => void;
  updateElement: (id: string, patch: Partial<Omit<SEElement, "id">>) => void;
  moveElement: (id: string, position: SEVec) => void;
  resizeElement: (id: string, size: SESize) => void;
  removeElement: (id: string) => void;
  selectElement: (id: string | null) => void;
  isDraggingElement: boolean;
  setIsDraggingElement: (value: boolean) => void;
};

export const EditorContext = createContext<ProviderData>({} as ProviderData);

let nextElementId = 1;
const generateId = () => `element-${nextElementId++}`;

export const EditorProvider: FC<PropsWithChildren> = ({ children }) => {
  const [elements, setElements] = useState<SEElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewPort, setViewPort] = useState<SERect>({ x: 0, y: 0, w: 0, h: 0 });
  const [isDraggingElement, setIsDraggingElement] = useState(false);

  const addElement = (type: string) => {
    const definition = ShapeRegistry.get(type);
    if (!definition) return;

    const element: SEElement = {
      id: generateId(),
      type,
      position: { x: 0, y: 0 },
      size: { ...definition.defaultSize },
      props: { ...definition.defaultProps },
    };

    setElements((prev) => [...prev, element]);
    setSelectedId(element.id);
  };

  const updateElement = (id: string, patch: Partial<Omit<SEElement, "id">>) => {
    setElements((prev) =>
      prev.map((element) => (element.id === id ? { ...element, ...patch } : element)),
    );
  };

  const moveElement = (id: string, position: SEVec) => updateElement(id, { position });

  const resizeElement = (id: string, size: SESize) => updateElement(id, { size });

  const removeElement = (id: string) => {
    setElements((prev) => prev.filter((element) => element.id !== id));
    setSelectedId((prev) => (prev === id ? null : prev));
  };

  const selectElement = (id: string | null) => setSelectedId(id);

  return (
    <EditorContext.Provider
      value={{
        elements,
        selectedId,
        viewPort,
        setViewPort,
        addElement,
        updateElement,
        moveElement,
        resizeElement,
        removeElement,
        selectElement,
        isDraggingElement,
        setIsDraggingElement,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
};

export const useEditorContext = () => useContext(EditorContext);
