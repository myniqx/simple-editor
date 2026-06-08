import { SEControlDefinition } from "../Common/type";

const controls = new Map<string, SEControlDefinition<any>>();

export const ControlRegistry = {
  register<TValue>(definition: SEControlDefinition<TValue>) {
    controls.set(definition.name, definition);
  },
  get(name: string): SEControlDefinition<any> | undefined {
    return controls.get(name);
  },
  getAll(): SEControlDefinition<any>[] {
    return Array.from(controls.values());
  },
};
