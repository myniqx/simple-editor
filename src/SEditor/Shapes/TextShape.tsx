import { SEShapeDefinition } from "../Common/type";

export type TextShapeProps = {
  content: string;
  fontSize: number;
  color: string;
};

export const TextShapeDefinition: SEShapeDefinition<TextShapeProps> = {
  type: "text",
  label: "Text",
  defaultSize: { w: 200, h: 60 },
  defaultProps: {
    content: "Text",
    fontSize: 16,
    color: "#000000",
  },
  propsSchema: [
    { key: "content", label: "Content", control: "text" },
    { key: "fontSize", label: "Font Size", control: "number", controlOptions: { min: 8, max: 200 } },
    { key: "color", label: "Color", control: "color" },
  ],
  render: ({ element }) => (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        fontSize: element.props.fontSize,
        color: element.props.color,
        overflow: "hidden",
      }}
    >
      {element.props.content}
    </div>
  ),
};
