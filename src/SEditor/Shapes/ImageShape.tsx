import { SEShapeDefinition } from "../Common/type";

export type ImageShapeProps = {
  src: string;
  fit: string;
};

export const ImageShapeDefinition: SEShapeDefinition<ImageShapeProps> = {
  type: "image",
  label: "Image",
  defaultSize: { w: 200, h: 150 },
  defaultProps: {
    src: "https://placehold.co/200x150",
    fit: "cover",
  },
  propsSchema: [
    { key: "src", label: "Source URL", control: "text" },
    { key: "fit", label: "Fit", control: "select", controlOptions: { options: ["cover", "contain", "fill"] } },
  ],
  render: ({ element }) => (
    <img
      src={element.props.src}
      alt=""
      style={{
        width: "100%",
        height: "100%",
        objectFit: element.props.fit as React.CSSProperties["objectFit"],
        display: "block",
      }}
    />
  ),
};
