import { Colors } from "../Constants/Colors";

export const SEProps = () => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width: "100%",
        overflow: "hidden",
        background: Colors.gray[700],
        borderColor: Colors.gray[500],
        borderWidth: "1px",
        color: Colors.white,
      }}
    >
      <p>SE Props</p>
    </div>
  );
};
