import React, { useEffect, useRef } from "react";
import { useEditorContext } from "../Common/EditorProvider";

interface GridBackgroundProps {
  gridSize: number;
  minScale?: number; // Minimum zoom scale (e.g., 0.1 for 10% zoom)
  maxScale?: number; // Maximum zoom scale (e.g., 4 for 400% zoom)
  children?: React.ReactNode;
}

export const SEGrid: React.FC<GridBackgroundProps> = ({ children }) => {
  const { handleMouseDown, handleWheel, wrapperStyle, gridStyle, setViewPort } =
    useEditorContext();

  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!gridRef.current) return;

    const updateViewport = () => {
      const grid = gridRef.current?.getBoundingClientRect();
      if (!grid) return;
      setViewPort({
        x: grid.x,
        y: grid.y,
        w: grid.width,
        h: grid.height,
      });
    };

    updateViewport(); // Initial update

    const resizeObserver = new ResizeObserver((entries) => {
      updateViewport(); // Update viewport after resize
    });

    resizeObserver.observe(gridRef.current);

    return () => {
      resizeObserver.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gridRef]);

  return (
    <div
      ref={gridRef}
      onMouseDown={handleMouseDown}
      onWheel={handleWheel}
      style={gridStyle}
    >
      {/* ... */}
      <div
        style={wrapperStyle}
      >
        {children}
      </div>
      {/* ... */}
    </div>
  );
};
