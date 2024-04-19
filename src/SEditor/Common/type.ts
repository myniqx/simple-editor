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
