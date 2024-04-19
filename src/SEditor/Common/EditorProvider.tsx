import { FC, PropsWithChildren, useContext, useEffect } from "react";
// Provider.tsx
import React, { createContext, useState } from "react";
import { SERect } from "./type";

type ProviderData = {
  handleMouseDown: (event: React.MouseEvent<HTMLDivElement>) => void;
  handleWheel: (event: React.WheelEvent<HTMLDivElement>) => void;
  setViewPort: (rect: SERect) => void;
  viewPort: SERect;
  gridStyle: {};
  wrapperStyle: {};
};

export const EditorContext = createContext<ProviderData>({} as ProviderData);

type CapsEditorProviderProps = PropsWithChildren;

export const EditorProvider: FC<CapsEditorProviderProps> = ({ children }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [startDragPos, setStartDragPos] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [viewPort, setViewPort] = useState({
    x: 0,
    y: 0,
    w: 0,
    h: 0,
  } as SERect);
  const minScale = 0.4,
    maxScale = 3,
    gridSize = 15;
  const styles = {
    gridStyle: {},
    wrapperStyle: {},
  };

  const handleMouseMove = (event: MouseEvent) => {
    if (isDragging) {
      const maxWidth = viewPort.w - gridSize * scale;
      const maxHeight = viewPort.h - gridSize * scale;

      const newX = Math.max(
        0,
        Math.min(event.clientX - startDragPos.x, maxWidth),
      );
      const newY = Math.max(
        0,
        Math.min(event.clientY - startDragPos.y, maxHeight),
      );

      setPosition({ x: newX, y: newY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDragging]);

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    setStartDragPos({
      x: event.clientX - position.x,
      y: event.clientY - position.y,
    });
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    event.preventDefault();

    const scaleAdjustment = event.deltaY * -0.0001;
    const newScale = Math.min(
      Math.max(minScale, scale + scaleAdjustment),
      maxScale,
    );

    const mouseX = event.clientX - viewPort.x; // Mouse x position within the element
    const mouseY = event.clientY - viewPort.y; // Mouse y position within the element

    // Calculate the new position based on the mouse position and new scale
    const newPosition = {
      x: position.x - (mouseX / scale - mouseX / newScale),
      y: position.y - (mouseY / scale - mouseY / newScale),
    };

    setScale(newScale);
    setPosition(newPosition);
  };

  styles.wrapperStyle = {
    transform: `scale(${scale})`,
    transformOrigin: `${position.x}px ${position.y}px`, // Set the transform origin to mouse position
    position: "relative", // Ensure relative positioning
    left: `${position.x}px`, // Update left position
    top: `${position.y}px`, // Update top position
    width: '650px',
    height: '300px',
    background: "white",
  };

  styles.gridStyle = {
    cursor: isDragging ? "grabbing" : "grab",
    width: "100%",
    height: "100%",
    overflow: "hidden",
    position: "relative",
    backgroundSize: `${gridSize * scale}px ${gridSize * scale}px`,
    backgroundImage: `linear-gradient(to right, grey 1px, transparent 1px),
                          linear-gradient(to bottom, grey 1px, transparent 1px)`,
    backgroundPosition: `${position.x}px ${position.y}px`,
    transform: `scale(${scale})`,
    transformOrigin: `${position.x / viewPort.w}% ${position.y / viewPort.h}%`,
    userSelect: "none",
    flexGrow: 1,
  };

  return (
    <EditorContext.Provider
      value={{
        handleMouseDown,
        handleWheel,
        setViewPort,
        viewPort,
        gridStyle: styles.gridStyle,
        wrapperStyle: styles.wrapperStyle,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
};

export const useEditorContext = () => useContext(EditorContext);
