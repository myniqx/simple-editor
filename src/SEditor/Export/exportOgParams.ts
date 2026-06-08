import { SEElement } from "../Common/type";

export type SEOgParamElement = {
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  props: Record<string, unknown>;
};

export type SEOgParams = {
  elements: SEOgParamElement[];
};

export const exportOgParams = (elements: SEElement[]): SEOgParams => ({
  elements: elements.map((element) => ({
    type: element.type,
    x: element.position.x,
    y: element.position.y,
    width: element.size.w,
    height: element.size.h,
    props: element.props,
  })),
});
