import { EditorProvider } from "./Common/EditorProvider";
import { SEMenu } from "./Components/SEMenu";
import { SEProps } from "./Components/SEProps";
import { SEViewport } from "./Components/SEViewport";

export const SimpleEditor: React.FC = () => {
  return (
    <EditorProvider>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          width: "100%",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            flexShrink: 0,
            flexGrow: 0,
            overflow: "hidden",
          }}
        >
          <SEMenu />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "row-reverse",
            flexGrow: 1,
          }}
        >
          <div
            style={{
              flexGrow: 0,
              flexShrink: 0,

            }}
          >
            <SEProps />
          </div>
          <div
            style={{
              flexGrow: 1,
            }}
          >
            <SEViewport>
              <p> What the hell </p>
              <p> this is goood </p>

              <button> click this </button>
            </SEViewport>
          </div>
        </div>
      </div>
    </EditorProvider>
  );
};
