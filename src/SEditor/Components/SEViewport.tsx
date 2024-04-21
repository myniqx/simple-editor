import { CSSProperties, FC, PropsWithChildren, RefObject, useEffect, useRef, useState } from "react";
import { Colors } from "../Constants/Colors";

const defaultValues: OptionsProps = {
  width: 800, // Canvas width
  height: 600, // Canvas height
  offsetX: 0, // Pan offset (from canvas center)
  offsetY: 0,
  scale: 1,
  scaleMax: 10,
  scaleMin: 0.05,
  scaleFactor: 0.2,
  transitionDuration: 250,
  gridSize: 10,
  padding: 40,
  panStep: 50,
  fitOnInit: true,
  canDrag: true,
  canPinch: true,
  showGrid: true,
  scrollbarsWidth: 14, // px
  scaleOptions: Array.from({ length: 10 }, (_, i) => 0.25 * (i + 1)),
}

export type OptionsProps = {
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  scale: number;
  scaleMax: number;
  scaleMin: number;
  scaleFactor: number;
  transitionDuration: number;
  gridSize: number;
  padding: number;
  panStep: number;
  fitOnInit: boolean;
  canDrag: boolean;
  canPinch: boolean;
  showGrid: boolean;
  scrollbarsWidth: number;
  scaleOptions: number[]
};

const defaultStyle: StyleProps = {
  gridColor: Colors.cyan[700],
  canvasShadow: Colors.gray[800],
  canvasBackground: Colors.white,
  viewPortBackground: Colors.green[300],
  scrollBackground: Colors.gray[800],
  scrollColor: Colors.gray[500],
  trackBackground: Colors.gray[600],

  trackStyle: {
    background: Colors.gray[600],
    borderRadius: 12,
  },
  thumbStyle: {
    background: Colors.red[600],
    borderRadius: 12,
    margin: 1,
  },
  controlButtonStyle: {
    flex: 'none',
    outline: 'none',
    border: 0,
    background: Colors.red[700],
    color: Colors.gray[100],
    fontSize: '11px',
    padding: '0 0.5rem',
  },
  scrollPanButtonStyle: {
    flex: 'none',
    outline: 'none',
    border: 0,
    background: Colors.gray[800],
    color: Colors.gray[500],
    fontSize: '11px',
  }
}

export type StyleProps = {
  trackStyle: CSSProperties
  thumbStyle: CSSProperties
  controlButtonStyle: CSSProperties
  scrollPanButtonStyle: CSSProperties

  trackBackground: string;
  gridColor: string;
  canvasShadow: string;
  canvasBackground: string;
  viewPortBackground: string;
  scrollBackground: string;
  scrollColor: string;
}

type SEViewportProps = PropsWithChildren<{
  options?: OptionsProps
  styles?: StyleProps
}>

export const SEViewport: FC<SEViewportProps> = ({
  children,
  ...props
}) => {
  const options = { ...props.options, ...defaultValues };
  const styles = { ...props.styles, ...defaultStyle };
  const parentRef = useRef<HTMLDivElement>(null)
  const viewPortRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const trackXRef = useRef<HTMLDivElement>(null)
  const trackYRef = useRef<HTMLDivElement>(null)
  const thumbXRef = useRef<HTMLDivElement>(null)
  const thumbYRef = useRef<HTMLDivElement>(null)
  const scaleRef = useRef<HTMLSelectElement>(null)
  const [transformData, setTransformData] = useState({
    offsetX: options.offsetX,
    offsetY: options.offsetY,
    scale: options.scale
  })
  const [barMetrics, setBarMetrics] = useState({
    xWidth: 0,
    xLeft: 0,
    yHeight: 0,
    yTop: 0
  })
  const [transitionDurations, setTransitionDurations] = useState({
    thumbXLeft: 0,
    thumbYTop: 0,
    thumbXWidth: 0,
    thumbYHeight: 0,
    scale: 0,
    offset: 0,
  })

  const [optionsData, setOptionsData] = useState({
    isDrag: false,
    isPinch: false,
    showGrid: options.showGrid,
    pinchDistance: 0
  })

  const pointers: Record<string, Map<number, PointerEvent>> = {};

  const pointersUpdate = (ev: PointerEvent) => {
    if (!pointers[ev.pointerType])
      pointers[ev.pointerType] = new Map();
    pointers[ev.pointerType].set(ev.pointerId, ev);
  }
  const pointersDelete = (ev: PointerEvent) => pointers[ev.pointerType].delete(ev.pointerId);

  const handlePointer = (ev: PointerEvent) => {
    const pointersType = pointers[ev.pointerType];
    const pointsEvents = Array.from(pointersType.values());
    const pointersTot = pointersType.size;
    const isPinch = pointersTot === 2 && options.canPinch;

    const [pointer1, pointer2] = pointsEvents;

    let movementX = pointer1.movementX;
    let movementY = pointer1.movementY;

    if (isPinch) {
      const pointM = {
        x: pointer1.x + (pointer2.x - pointer1.x) * 0.5,
        y: pointer1.y + (pointer2.y - pointer1.y) * 0.5,
      };

      const pinchDistanceNew = pointsDistance(pointer2.x, pointer1.x, pointer2.y, pointer1.y);
      const pinchDistanceOld = optionsData.pinchDistance ?? pinchDistanceNew;
      const pinchDistanceDiff = pinchDistanceNew - pinchDistanceOld;
      setOptionsData((prev) => ({ ...prev, pinchDistance: pinchDistanceNew }));
      const delta = pinchDistanceDiff * 0.025;
      const newScale = calcScaleDelta(delta);

      const { originX, originY } = getPointerOrigin(pointM);

      scaleTo(newScale, originX, originY);

      movementX = (pointer1.movementX + pointer2.movementX) / 2;
      movementY = (pointer1.movementY + pointer2.movementY) / 2;
    }

    if (options.canDrag) {
      panMove(movementX, movementY);
    }
  };

  const onStart = (ev: PointerEvent) => {
    pointersUpdate(ev);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    setOptionsData((prev) => ({ ...prev, isDrag: true }));
  };

  const onMove = (ev: PointerEvent) => {
    pointersUpdate(ev);
    handlePointer(ev);
  };

  const onEnd = (ev: PointerEvent) => {
    pointersDelete(ev);

    const pointersType = pointers[ev.pointerType];
    const pointersTot = pointersType.size;

    if (pointersTot === 0) {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    }

    setOptionsData((prev) => ({
      ...prev,
      isDrag: !pointersTot ? false : prev.isDrag,
      pinchDistance: pointersTot < 2 ? 0 : prev.pinchDistance,
    }));
  };

  const getPointerOrigin = ({ x, y }: { x: number, y: number }) => {
    const viewport = getViewport();
    const canvas = getCanvas();
    const originX = x - viewport.x - canvas.x - canvas.width / 2;
    const originY = y - viewport.y - canvas.y - canvas.height / 2;
    return { originX, originY }
  }

  const getWheelDelta = (deltaY: number) => {
    const delta = Math.sign(-deltaY);
    return delta;
  }

  const calcScaleDelta = (delta: number) => {
    const scale = transformData.scale * Math.exp(delta * options.scaleFactor);
    const scaleNew = clamp(scale, options.scaleMin, options.scaleMax);
    return scaleNew;
  }

  const scaleDelta = (delta: number) => {
    const scaleNew = calcScaleDelta(delta);
    scaleTo(scaleNew);
  }

  const scaleWheel = (ev: React.WheelEvent) => {
    ev.preventDefault();
    const delta = getWheelDelta(ev.deltaY);
    const scaleNew = calcScaleDelta(delta);
    const { originX, originY } = getPointerOrigin({ x: ev.clientX, y: ev.clientY });
    scaleTo(scaleNew, originX, originY);
  }

  const getViewport = () => {
    const { width, height, x, y } =
      viewPortRef?.current?.getBoundingClientRect() ??
      { width: 0, height: 0, x: 0, y: 0 };
    return { width, height, x, y };
  }

  const getCanvas = () => {
    const vpt = getViewport();
    const width = options.width * transformData.scale;
    const height = options.height * transformData.scale;
    const x = (vpt.width - width) / 2 + transformData.offsetX;
    const y = (vpt.height - height) / 2 + transformData.offsetY;
    return { width, height, x, y };
  }

  const getArea = () => {
    const vpt = getViewport();
    const cvs = getCanvas();
    const width = (vpt.width - options.padding) * 2 + cvs.width;
    const height = (vpt.height - options.padding) * 2 + cvs.height;
    return { width, height };
  }

  const transformDelta = (deltaX: number, deltaY: number, scale: number) => {
    const newScale = clamp(scale, options.scaleMin, options.scaleMax);
    const viewport = getViewport();
    const width = options.width * newScale;
    const height = options.height * newScale;
    const spaceX = viewport.width / 2 + width / 2 - options.padding;
    const spaceY = viewport.height / 2 + height / 2 - options.padding;

    setTransformData((prev) => ({
      scale: newScale,
      offsetX: clamp(prev.offsetX + deltaX, -spaceX, spaceX),
      offsetY: clamp(prev.offsetY + deltaY, -spaceY, spaceY)
    }))
  }

  const transformTo = (offsetX: number, offsetY: number, scale: number) => {
    const newScale = clamp(scale, options.scaleMin, options.scaleMax);
    const viewport = getViewport();
    const width = options.width * newScale;
    const height = options.height * newScale;
    const spaceX = viewport.width / 2 + width / 2 - options.padding;
    const spaceY = viewport.height / 2 + height / 2 - options.padding;

    setTransformData((prev) => ({
      scale: newScale,
      offsetX: clamp(offsetX, -spaceX, spaceX),
      offsetY: clamp(offsetY, -spaceY, spaceY)
    }))
  }


  const panMove = (deltaX: number, deltaY: number) => {
    const vpt = getViewport();
    const width = options.width * transformData.scale;
    const height = options.height * transformData.scale;
    const spaceX = vpt.width / 2 + width / 2 - options.padding;
    const spaceY = vpt.height / 2 + height / 2 - options.padding;

    setTransformData((prev) => ({
      ...prev,
      offsetX: clamp(prev.offsetX + deltaX, -spaceX, spaceX),
      offsetY: clamp(prev.offsetY + deltaY, -spaceY, spaceY)
    }));
  }

  const transform = () => {
    const scaleDuration = optionsData.isPinch || optionsData.isDrag ? 0 : options.transitionDuration;
    const translateDuration = optionsData.isDrag ? 0 : options.transitionDuration;

    if (!canvasRef || !canvasRef.current) return
    const elCanvas = canvasRef.current

    elCanvas.style.transition = `scale ${scaleDuration}ms, translate ${translateDuration}ms`;
    elCanvas.addEventListener("transitionend", () => {
      elCanvas.style.transition = `scale 0, translate 0`;
    }, { once: true });

    elCanvas.style.scale = transformData.scale.toString();
    elCanvas.style.translate = `${transformData.offsetX}px ${transformData.offsetY}px`;

    updateScrollbars();
  }

  const updateScrollbars = () => {
    if (
      !thumbXRef || !thumbXRef.current ||
      !thumbYRef || !thumbYRef.current ||
      !canvasRef || !canvasRef.current)
      return

    const tX = thumbXRef.current
    const tY = thumbYRef.current
    const c = canvasRef.current

    const viewport = getViewport();
    const canvas = getCanvas();
    const area = getArea();
    const thumbSizeX = viewport.width ** 2 / area.width;
    const thumbSizeY = viewport.height ** 2 / area.height;
    const thumbPosX = (viewport.width - canvas.x - options.padding) / viewport.width * thumbSizeX;
    const thumbPosY = (viewport.height - canvas.y - options.padding) / viewport.height * thumbSizeY;
    const widthPercent = thumbSizeX / viewport.width * 100;
    const leftPercent = thumbPosX / viewport.width * 100;
    const heightPercent = thumbSizeY / viewport.height * 100;
    const topPercent = thumbPosY / viewport.height * 100;
    const scaleDuration = optionsData.isPinch || optionsData.isDrag ? 0 : options.transitionDuration;
    const translateDuration = optionsData.isDrag ? 0 : options.transitionDuration;

    tX.style.transition = `width ${scaleDuration}ms, left ${translateDuration}ms`;
    tY.style.transition = `height ${scaleDuration}ms, top ${translateDuration}ms`;
    c.addEventListener("transitionend", () => {
      tX.style.transition = `width 0, left 0`;
      tY.style.transition = `height 0, top 0`;
    }, { once: true });

    tX.style.width = `${widthPercent}%`;
    tX.style.left = `${leftPercent}%`;
    tY.style.height = `${heightPercent}%`;
    tY.style.top = `${topPercent}%`;
  }

  const resize = (width: number | undefined = undefined, height: number | undefined = undefined) => {
    if (!canvasRef || !canvasRef.current) return
    options.width = width ?? options.width;
    options.height = height ?? options.height;
    canvasRef.current.style.width = `${options.width}px`;
    canvasRef.current.style.height = `${options.height}px`;
    updateScrollbars();
  }

  const fit = () => {
    if (!viewPortRef || !viewPortRef.current ||
      !canvasRef || !canvasRef.current)
      return
    const viewport = viewPortRef.current.getBoundingClientRect()
    const canvas = canvasRef.current
    const wRatio = viewport.right / (canvas.clientWidth + options.padding * 2);
    const hRatio = viewport.bottom / (canvas.clientHeight + options.padding * 2);
    const fitRatio = +Math.min(wRatio, hRatio).toFixed(1);
    transformTo(-viewport.left / 2, 0, fitRatio);
  }

  const scaleTo = (
    scaleNew = 1,
    originX: number | undefined = undefined,
    originY: number | undefined = undefined
  ) => {
    const scaleOld = transformData.scale;
    const clampedScale = clamp(scaleNew, options.scaleMin, options.scaleMax);

    // The default XY origin is in the canvas center, 
    // If the origin changed (i.e: by mouse wheel at
    // coordinates-from-center) use the new scaling origin:
    if (originX !== undefined && originY !== undefined) {
      // Calculate the XY as if the element is in its
      // original, non-scaled size: 
      const xOrg = originX / scaleOld;
      const yOrg = originY / scaleOld;

      // Calculate the scaled XY 
      const xNew = xOrg * clampedScale;
      const yNew = yOrg * clampedScale;

      // Retrieve the XY difference to be used as the change in offset:
      const xDiff = originX - xNew;
      const yDiff = originY - yNew;

      transformDelta(xDiff, yDiff, clampedScale);
    }
    else {
      setTransformData((prev) => ({ ...prev, scale: clampedScale }));
    }
  }

  useEffect(() => {
    transform();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transformData])

  useEffect(() => {
    dragHandler(trackXRef, {
      onDown: () => setOptionsData((prev) => ({ ...prev, isDrag: true })),
      onUp: () => setOptionsData((prev) => ({ ...prev, isDrag: false })),
      onMove: (ev) => {
        const offsetWidth = trackXRef.current?.offsetWidth
        if (!offsetWidth) return
        const area = getArea();
        panMove(-(area.width / offsetWidth) * ev.movementX, 0)
      }
    })

    dragHandler(trackYRef, {
      onDown: () => setOptionsData((prev) => ({ ...prev, isDrag: true })),
      onUp: () => setOptionsData((prev) => ({ ...prev, isDrag: false })),
      onMove: (ev) => {
        const offsetHeight = trackYRef.current?.offsetHeight
        if (!offsetHeight) return
        const area = getArea();
        panMove(0, -(area.height / offsetHeight) * ev.movementY);
      }
    });

    viewPortRef.current?.addEventListener("pointerdown", onStart, { passive: false });

    window.addEventListener("resize", () => {
      panMove(0, 0);
    });

    resize();
    if (options.fitOnInit) {
      fit();
    } else {
      transformDelta(options.offsetX, options.offsetY, options.scale);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const scaleList = (): number[] => {
    if (options.scaleOptions.includes(transformData.scale)) return options.scaleOptions
    const index = options.scaleOptions.findIndex((scale) => scale >= transformData.scale);
    if (index < 0) return [...options.scaleOptions, transformData.scale]
    const list = [...options.scaleOptions]
    list.splice(index, 0, transformData.scale);
    return list
  }

  return (
    <div
      ref={parentRef}
      style={{
        overflow: 'hidden',
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        flexGrow: 1,
      }}>
        <div
          ref={viewPortRef}
          onWheel={scaleWheel}
          style={{
            position: 'relative',
            display: 'flex',
            overflow: 'hidden',
            flexGrow: 1,
            background: styles.viewPortBackground,
            alignItems: 'center',
            justifyContent: 'center',
            touchAction: 'none',
          }}>

          <div style={{
            position: 'absolute',
            ...(options.gridSize ? {
              top: (transformData.offsetY % options.gridSize) - options.gridSize,
              left: (transformData.offsetX % options.gridSize) - options.gridSize,
              right: -options.gridSize,
              bottom: -options.gridSize,
              backgroundSize: `${options.gridSize}px ${options.gridSize}px`,
              backgroundImage: `linear-gradient(to right, ${styles.gridColor} 1px, transparent 1px),
                          linear-gradient(to bottom, ${styles.gridColor} 1px, transparent 1px)`,
            } : {
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            })
          }} />

          <div ref={canvasRef} style={{
            flex: 'none',
            transformOrigin: 'center',
            backfaceVisibility: 'hidden',
            background: styles.canvasBackground,
            boxShadow: `1px 1px 3px 2px ${styles.canvasShadow}`,
            userSelect: 'none',
          }}>
            {children}
          </div>
        </div>
        <div
          style={{
            width: options.scrollbarsWidth,
            height: `100%`,
            background: styles.trackBackground,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <button
            style={{ ...styles.scrollPanButtonStyle, transform: 'rotate(-90deg)' }}
            onClick={() => panMove(0, -options.panStep)}>
            &gt;
          </button>
          <div
            style={{
              flexGrow: 1,
              background: styles.scrollBackground,
            }}
          >
            <div
              ref={trackYRef}
              style={{
                ...styles.trackStyle,
                touchAction: 'none',
                position: 'relative',
                height: '100%',
                overflow: 'hidden',
              }}>
              <div
                ref={thumbYRef}
                style={{
                  ...styles.thumbStyle,
                  position: 'absolute',
                  width: options.scrollbarsWidth,
                }} />
            </div>
          </div>
          <button style={{
            ...styles.scrollPanButtonStyle, transform: 'rotate(90deg)'
          }} onClick={() => panMove(0, options.panStep)} >
            &gt;
          </button>
        </div>
      </div>

      <div style={{
        height: options.scrollbarsWidth,
        display: 'flex',
        flexDirection: 'row-reverse'
      }}>
        <div style={{
          display: 'flex',
          gap: 2,
          background: styles.scrollBackground
        }}>
          <button onClick={() => panMove(-options.panStep, 0)} style={styles.scrollPanButtonStyle}> &gt; </button>
          <button id="zoomOut" style={styles.controlButtonStyle} onClick={() => scaleDelta(-1)}>-</button>
          <button id="zoomIn" style={styles.controlButtonStyle} onClick={() => scaleDelta(1)}>+</button>
          <select ref={scaleRef} id="zoomPct" style={styles.controlButtonStyle} onChange={(e) => scaleTo(+e.target.value)}>
            {scaleList().map((scale) => <option
              key={scale}
              selected={scale === transformData.scale}
              value={scale}>
              {(100 * scale).toFixed(0)}%
            </option>)}
          </select>
          <button id="fit" style={styles.controlButtonStyle} onClick={() => fit()}>Fit</button>
        </div>
        <div
          style={{
            flexGrow: 1,
            background: styles.scrollBackground,
          }}>
          <div
            ref={trackXRef}
            style={{
              ...styles.trackStyle,
              touchAction: 'none',
              position: 'relative',
              height: options.scrollbarsWidth,
            }}>
            <div
              ref={thumbXRef}
              style={{
                ...styles.thumbStyle,
                position: 'absolute',
                height: options.scrollbarsWidth,
              }}>
            </div>
          </div>
        </div>
        <button onClick={() => panMove(options.panStep, 0)} style={styles.scrollPanButtonStyle}> &lt; </button>
      </div>
    </div >
  )
}


const dragHandler = (
  ref: RefObject<HTMLDivElement> | null,
  evFn: {
    onMove: (evt: PointerEvent) => void,
    onUp?: (evt: PointerEvent) => void,
    onDown?: (evt: PointerEvent) => void
  }) => {
  if (!ref || !ref.current) return
  const el = ref.current
  const onUp = (evt: PointerEvent) => {
    window.removeEventListener("pointermove", evFn.onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    evFn.onUp?.(evt);
  };
  el.addEventListener("pointerdown", (evt: PointerEvent) => {
    evt.preventDefault();
    window.addEventListener("pointermove", evFn.onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    evFn.onDown?.(evt);
  });
};

const clamp = (val: number, min: number, max: number): number => Math.min(Math.max(val, min), max);

const pointsDistance =
  (x1: number, x2: number, y1: number, y2: number): number =>
    Math.hypot(x2 - x1, y2 - y1);
