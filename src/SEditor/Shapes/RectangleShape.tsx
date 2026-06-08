import { SEShapeDefinition } from "../Common/type";

export type RectangleShapeProps = {
  fill: string;
  borderRadius: number;
};

export const RectangleShapeDefinition: SEShapeDefinition<RectangleShapeProps> = {
  type: "rectangle",
  label: "Rectangle",
  defaultSize: { w: 160, h: 100 },
  defaultProps: {
    fill: "#FF4F00",
    borderRadius: 0,
  },
  propsSchema: [
    { key: "fill", label: "Fill", control: "color" },
    { key: "borderRadius", label: "Border Radius", control: "number", controlOptions: { min: 0, max: 200 } },
  ],
  render: ({ element }) => (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: element.props.fill,
        borderRadius: element.props.borderRadius,
      }}
    />
  ),
};
