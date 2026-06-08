import { SEShapeDefinition } from "../Common/type";

const shapes = new Map<string, SEShapeDefinition<any>>();

export const ShapeRegistry = {
  register<TProps>(definition: SEShapeDefinition<TProps>) {
    shapes.set(definition.type, definition);
  },
  get(type: string): SEShapeDefinition<any> | undefined {
    return shapes.get(type);
  },
  getAll(): SEShapeDefinition<any>[] {
    return Array.from(shapes.values());
  },
};
