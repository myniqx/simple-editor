import { ShapeRegistry } from "../Registry/ShapeRegistry";
import { TextShapeDefinition } from "./TextShape";
import { RectangleShapeDefinition } from "./RectangleShape";
import { ImageShapeDefinition } from "./ImageShape";

export * from "./TextShape";
export * from "./RectangleShape";
export * from "./ImageShape";

export const registerDefaultShapes = () => {
  ShapeRegistry.register(TextShapeDefinition);
  ShapeRegistry.register(RectangleShapeDefinition);
  ShapeRegistry.register(ImageShapeDefinition);
};
