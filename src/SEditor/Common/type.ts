import type { FC } from "react";

export type SESize = {
  w: number;
  h: number;
};

export type SEVec = {
  x: number;
  y: number;
};

export type SERelativeWidth = number;

export type SERect = SEVec & SESize;

export type SEOptions = {
  snapToGrid: boolean;
  showGrid: boolean;
  gridStep: number;
};

export type SECanvasOptions = {
  size: SESize;
  borderRadius: SERelativeWidth;
};

export type SEElement<TProps = Record<string, unknown>> = {
  id: string;
  type: string;
  position: SEVec;
  size: SESize;
  props: TProps;
};

export type SEPropFieldSchema = {
  key: string;
  label: string;
  control: string;
  defaultValue?: unknown;
  controlOptions?: Record<string, unknown>;
};

export type SEShapeDefinition<TProps = Record<string, unknown>> = {
  type: string;
  label: string;
  defaultSize: SESize;
  defaultProps: TProps;
  propsSchema: SEPropFieldSchema[];
  render: FC<{ element: SEElement<TProps> }>;
};

export type SEControlDefinition<TValue = unknown> = {
  name: string;
  render: FC<{
    value: TValue;
    onChange: (value: TValue) => void;
    options?: Record<string, unknown>;
  }>;
};
