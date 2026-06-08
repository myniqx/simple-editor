import { SEElement, SESize } from "../Common/type";

const escapeXml = (value: string) =>
  value.replace(/[<>&'"]/g, (char) => {
    switch (char) {
      case "<": return "&lt;";
      case ">": return "&gt;";
      case "&": return "&amp;";
      case "'": return "&apos;";
      case '"': return "&quot;";
      default: return char;
    }
  });

const elementToSvg = (element: SEElement): string => {
  const { x, y } = element.position;
  const { w, h } = element.size;

  switch (element.type) {
    case "rectangle": {
      const { fill = "#000000", borderRadius = 0 } = element.props as {
        fill?: string;
        borderRadius?: number;
      };
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${escapeXml(String(fill))}" rx="${borderRadius}" />`;
    }
    case "text": {
      const { content = "", fontSize = 16, color = "#000000" } = element.props as {
        content?: string;
        fontSize?: number;
        color?: string;
      };
      return `<text x="${x}" y="${y + fontSize}" font-size="${fontSize}" fill="${escapeXml(String(color))}">${escapeXml(String(content))}</text>`;
    }
    case "image": {
      const { src = "" } = element.props as { src?: string };
      return `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${escapeXml(String(src))}" />`;
    }
    default:
      return "";
  }
};

export const exportSvg = (elements: SEElement[], canvasSize: SESize): string => {
  const body = elements.map(elementToSvg).filter(Boolean).join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasSize.w}" height="${canvasSize.h}" viewBox="0 0 ${canvasSize.w} ${canvasSize.h}">
  ${body}
</svg>`;
};
