import { ControlRegistry } from "./ControlRegistry";
import { Colors } from "../Constants/Colors";

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  background: Colors.gray[800],
  color: Colors.white,
  border: `1px solid ${Colors.gray[600]}`,
  borderRadius: 4,
  padding: "4px 6px",
  fontSize: 12,
};

export const registerDefaultControls = () => {
  ControlRegistry.register<string>({
    name: "text",
    render: ({ value, onChange }) => (
      <input
        type="text"
        style={inputStyle}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
      />
    ),
  });

  ControlRegistry.register<number>({
    name: "number",
    render: ({ value, onChange, options }) => (
      <input
        type="number"
        style={inputStyle}
        value={value ?? 0}
        min={options?.min as number | undefined}
        max={options?.max as number | undefined}
        step={(options?.step as number | undefined) ?? 1}
        onChange={(e) => onChange(e.target.valueAsNumber)}
      />
    ),
  });

  ControlRegistry.register<string>({
    name: "color",
    render: ({ value, onChange }) => (
      <input
        type="color"
        style={{ ...inputStyle, padding: 2, height: 28 }}
        value={value ?? "#000000"}
        onChange={(e) => onChange(e.target.value)}
      />
    ),
  });

  ControlRegistry.register<string>({
    name: "select",
    render: ({ value, onChange, options }) => {
      const choices = (options?.options as string[] | undefined) ?? [];
      return (
        <select
          style={inputStyle}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        >
          {choices.map((choice) => (
            <option key={choice} value={choice}>
              {choice}
            </option>
          ))}
        </select>
      );
    },
  });
};
