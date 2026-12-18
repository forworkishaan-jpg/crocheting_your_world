import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";

type Shape = "circle" | "triangle" | "square";
type Theme = "auto" | "light" | "dark";
type ColorOption = string | { stops: [string, string] };

type CursorWaveProps = {
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  cellSize?: number;
  influenceRadiusVmin?: number;
  attackTime?: number;
  releaseTime?: number;
  idleScale?: number;
  minPeakScale?: number;
  maxPeakScale?: number;
  burstSpeed?: number;
  burstThickness?: number;
  backgroundColor?: string;
  shapes?: Shape[];
  colors?: ColorOption[];
  theme?: Theme;
  rotation?: number;
  roundness?: number;
  dpr?: number;
  opacity?: number;
  /** Set false to disable the click/tap expanding ring. */
  clickBurst?: boolean;
};

export type CursorWaveHandle = {
  /** Trigger an expanding ring. Coordinates are viewport/client coordinates. */
  burst: (clientX?: number, clientY?: number) => void;
};

type Cell = {
  x: number;
  y: number;
  shape: Shape;
  color: ColorOption;
  rotation: number;
  peakScale: number;
  energy: number;
  scale: number;
};

type Burst = {
  x: number;
  y: number;
  startedAt: number;
  hit: Set<number>;
};

const CROCHET_PALETTE: ColorOption[] = [
  "#D9A6A0", // dusty rose
  "#B8C5A6", // sage
  "#E8CBBE", // blush beige
  "#C7A88B", // warm yarn
  "#D8B7C8", // muted mauve
];

const DARK_PALETTE: ColorOption[] = [
  "#D9A6A0",
  "#B8C5A6",
  "#E8CBBE",
  "#C7A88B",
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

// Stable pseudo-random values keep the grid from changing on every render.
function randomFrom(index: number, salt: number) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453123;
  return value - Math.floor(value);
}

function roundedPolygonPath(
  context: CanvasRenderingContext2D,
  points: Array<[number, number]>,
  radius: number,
) {
  const count = points.length;
  const corners = points.map(([x, y], index) => {
    const previous = points[(index - 1 + count) % count];
    const next = points[(index + 1) % count];

    const previousLength = Math.hypot(previous[0] - x, previous[1] - y);
    const nextLength = Math.hypot(next[0] - x, next[1] - y);
    const cut = Math.min(radius, previousLength * 0.45, nextLength * 0.45);

    const before: [number, number] = [
      x + ((previous[0] - x) / (previousLength || 1)) * cut,
      y + ((previous[1] - y) / (previousLength || 1)) * cut,
    ];
    const after: [number, number] = [
      x + ((next[0] - x) / (nextLength || 1)) * cut,
      y + ((next[1] - y) / (nextLength || 1)) * cut,
    ];

    return { before, corner: [x, y] as [number, number], after };
  });

  context.beginPath();
  context.moveTo(corners[0].after[0], corners[0].after[1]);
  for (let index = 1; index <= count; index += 1) {
    const corner = corners[index % count];
    context.lineTo(corner.before[0], corner.before[1]);
    context.quadraticCurveTo(
      corner.corner[0],
      corner.corner[1],
      corner.after[0],
      corner.after[1],
    );
  }
  context.closePath();
}

function drawShape(
  context: CanvasRenderingContext2D,
  shape: Shape,
  size: number,
  roundness: number,
) {
  const half = size / 2;

  if (shape === "circle") {
    context.beginPath();
    context.arc(0, 0, half, 0, Math.PI * 2);
    context.closePath();
    return;
  }

  if (shape === "square") {
    const radius = half * clamp(roundness, 0, 1);
    context.beginPath();
    context.roundRect(-half, -half, size, size, radius);
    context.closePath();
    return;
  }

  roundedPolygonPath(
    context,
    [
      [0, -half],
      [half * 0.92, half * 0.78],
      [-half * 0.92, half * 0.78],
    ],
    half * clamp(roundness, 0, 1) * 0.65,
  );
}

function applyColor(
  context: CanvasRenderingContext2D,
  color: ColorOption,
  size: number,
) {
  if (typeof color === "string") {
    context.fillStyle = color;
    return;
  }

  const gradient = context.createRadialGradient(
    -size * 0.18,
    -size * 0.2,
    size * 0.04,
    0,
    0,
    size * 0.72,
  );
  gradient.addColorStop(0, color.stops[0]);
  gradient.addColorStop(1, color.stops[1]);
  context.fillStyle = gradient;
}

export const CursorWave = forwardRef<CursorWaveHandle, CursorWaveProps>(
  function CursorWave(
    {
      width = "100%",
      height = "100%",
      className = "",
      style,
      children,
      cellSize = 40,
      influenceRadiusVmin = 30,
      attackTime = 0.5,
      releaseTime = 0.6,
      idleScale = 0.09,
      minPeakScale = 1,
      maxPeakScale = 3,
      burstSpeed = 1200,
      burstThickness = 180,
      backgroundColor,
      shapes = ["circle", "triangle", "square"],
      colors,
      theme = "auto",
      rotation = 360,
      roundness = 0.2,
      dpr = 2,
      opacity = 1,
      clickBurst = true,
    },
    forwardedRef,
  ) {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const pointerRef = useRef<{ x: number; y: number } | null>(null);
    const burstsRef = useRef<Burst[]>([]);
    const burstHandlerRef = useRef<(clientX?: number, clientY?: number) => void>(
      () => undefined,
    );

    useImperativeHandle(
      forwardedRef,
      () => ({
        burst: (clientX, clientY) => burstHandlerRef.current(clientX, clientY),
      }),
      [],
    );

    useEffect(() => {
      const wrapper = wrapperRef.current;
      const canvas = canvasRef.current;
      const context = canvas?.getContext("2d");
      if (!wrapper || !canvas || !context) return;

      let frameId = 0;
      let lastFrameTime = 0;
      let widthPx = 0;
      let heightPx = 0;
      let pixelRatio = 1;
      let cells: Cell[] = [];
      let disposed = false;
      const safeCellSize = Math.max(8, cellSize);
      const safeAttack = Math.max(0.01, attackTime);
      const safeRelease = Math.max(0.01, releaseTime);
      const safeShapes: Shape[] = shapes.length ? shapes : ["circle"];
      const isDark =
        theme === "dark" ||
        (theme === "auto" &&
          window.matchMedia?.("(prefers-color-scheme: dark)").matches);
      const palette = colors?.length
        ? colors
        : isDark
          ? DARK_PALETTE
          : CROCHET_PALETTE;

      const resize = () => {
        const rect = wrapper.getBoundingClientRect();
        widthPx = Math.max(1, rect.width);
        heightPx = Math.max(1, rect.height);
        pixelRatio = Math.min(Math.max(1, window.devicePixelRatio || 1), dpr);
        canvas.width = Math.round(widthPx * pixelRatio);
        canvas.height = Math.round(heightPx * pixelRatio);
        canvas.style.width = `${widthPx}px`;
        canvas.style.height = `${heightPx}px`;
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        const columns = Math.ceil(widthPx / safeCellSize) + 1;
        const rows = Math.ceil(heightPx / safeCellSize) + 1;
        const nextCells: Cell[] = [];

        for (let row = 0; row < rows; row += 1) {
          for (let column = 0; column < columns; column += 1) {
            const index = row * columns + column;
            const shapeIndex = Math.floor(randomFrom(index, 1) * safeShapes.length);
            const colorIndex = Math.floor(randomFrom(index, 2) * palette.length);
            const randomPeak = randomFrom(index, 3);
            const randomRotation = (randomFrom(index, 4) - 0.5) * rotation;

            nextCells.push({
              x: column * safeCellSize + safeCellSize / 2,
              y: row * safeCellSize + safeCellSize / 2,
              shape: safeShapes[shapeIndex],
              color: palette[colorIndex],
              rotation: (randomRotation * Math.PI) / 180,
              peakScale: minPeakScale + randomPeak * (maxPeakScale - minPeakScale),
              energy: 0,
              scale: idleScale,
            });
          }
        }
        cells = nextCells;
      };

      const activateAt = (x: number, y: number) => {
        const radius =
          (Math.min(widthPx, heightPx) * Math.max(1, influenceRadiusVmin)) / 100;
        if (radius <= 0) return;

        for (const cell of cells) {
          const distance = Math.hypot(cell.x - x, cell.y - y);
          if (distance > radius) continue;
          const falloff = 1 - distance / radius;
          const strength = falloff * falloff;
          cell.energy = Math.max(cell.energy, strength);
        }
      };

      const activateAlongPath = (fromX: number, fromY: number, toX: number, toY: number) => {
        const distance = Math.hypot(toX - fromX, toY - fromY);
        const steps = Math.max(1, Math.ceil(distance / (safeCellSize * 0.28)));
        for (let step = 0; step <= steps; step += 1) {
          const progress = step / steps;
          activateAt(
            fromX + (toX - fromX) * progress,
            fromY + (toY - fromY) * progress,
          );
        }
      };

      const triggerBurst = (clientX?: number, clientY?: number) => {
        const rect = wrapper.getBoundingClientRect();
        const x =
          typeof clientX === "number" ? clientX - rect.left : widthPx / 2;
        const y =
          typeof clientY === "number" ? clientY - rect.top : heightPx / 2;
        burstsRef.current.push({ x, y, startedAt: performance.now(), hit: new Set() });
      };
      burstHandlerRef.current = triggerBurst;

      const onPointerMove = (event: PointerEvent) => {
        const rect = wrapper.getBoundingClientRect();
        const next = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        const previous = pointerRef.current;
        if (previous) {
          activateAlongPath(previous.x, previous.y, next.x, next.y);
        } else {
          activateAt(next.x, next.y);
        }
        pointerRef.current = next;
      };

      const onPointerLeave = () => {
        pointerRef.current = null;
      };

      const onPointerDown = (event: PointerEvent) => {
        if (!clickBurst) return;
        triggerBurst(event.clientX, event.clientY);
      };

      const draw = (time: number) => {
        if (disposed) return;
        const deltaSeconds = lastFrameTime
          ? Math.min((time - lastFrameTime) / 1000, 0.05)
          : 1 / 60;
        lastFrameTime = time;

        context.clearRect(0, 0, widthPx, heightPx);
        if (backgroundColor) {
          context.fillStyle = backgroundColor;
          context.fillRect(0, 0, widthPx, heightPx);
        }

        const attackBlend = 1 - Math.exp(-deltaSeconds / safeAttack);
        const now = performance.now();

        // Expanding click/tap rings energise cells as the ring passes them.
        burstsRef.current = burstsRef.current.filter((burst) => {
          const ageSeconds = (now - burst.startedAt) / 1000;
          const ringRadius = ageSeconds * Math.max(1, burstSpeed);
          if (ringRadius > Math.hypot(widthPx, heightPx) + burstThickness) return false;

          cells.forEach((cell, index) => {
            if (burst.hit.has(index)) return;
            const distance = Math.hypot(cell.x - burst.x, cell.y - burst.y);
            if (Math.abs(distance - ringRadius) <= burstThickness / 2) {
              cell.energy = Math.max(cell.energy, 0.9);
              burst.hit.add(index);
            }
          });
          return true;
        });

        cells.forEach((cell) => {
          cell.energy *= Math.exp(-deltaSeconds / safeRelease);
          if (cell.energy < 0.001) cell.energy = 0;

          const targetScale =
            idleScale + (cell.peakScale - idleScale) * cell.energy;
          cell.scale += (targetScale - cell.scale) * attackBlend;

          if (cell.scale < idleScale + 0.002 && cell.energy === 0) return;

          const size = safeCellSize * 0.72 * Math.max(0, cell.scale);
          if (size < 0.2) return;

          context.save();
          context.translate(cell.x, cell.y);
          context.rotate(cell.rotation);
          context.globalAlpha = clamp(opacity, 0, 1) * (0.6 + cell.energy * 0.4);
          applyColor(context, cell.color, size);
          drawShape(context, cell.shape, size, roundness);
          context.fill();
          context.restore();
        });

        // Optional content mask: clear the decorative grid under marked blocks.
        const maskedElements = wrapper.querySelectorAll<HTMLElement>(
          "[data-cursor-wave-mask]",
        );
        if (maskedElements.length) {
          context.save();
          context.globalCompositeOperation = "destination-out";
          const wrapperRect = wrapper.getBoundingClientRect();
          maskedElements.forEach((element) => {
            const rect = element.getBoundingClientRect();
            const x = rect.left - wrapperRect.left;
            const y = rect.top - wrapperRect.top;
            context.fillStyle = "rgba(0,0,0,1)";
            context.fillRect(x, y, rect.width, rect.height);
          });
          context.restore();
        }

        frameId = window.requestAnimationFrame(draw);
      };

      resize();
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(wrapper);
      wrapper.addEventListener("pointermove", onPointerMove, { passive: true });
      wrapper.addEventListener("pointerleave", onPointerLeave, { passive: true });
      wrapper.addEventListener("pointerdown", onPointerDown, { passive: true });

      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (!reducedMotion) {
        frameId = window.requestAnimationFrame(draw);
      } else {
        // Draw one still frame for visitors who request reduced motion.
        draw(performance.now());
        window.cancelAnimationFrame(frameId);
      }

      return () => {
        disposed = true;
        window.cancelAnimationFrame(frameId);
        resizeObserver.disconnect();
        wrapper.removeEventListener("pointermove", onPointerMove);
        wrapper.removeEventListener("pointerleave", onPointerLeave);
        wrapper.removeEventListener("pointerdown", onPointerDown);
        burstsRef.current = [];
        burstHandlerRef.current = () => undefined;
      };
    }, [
      attackTime,
      backgroundColor,
      burstSpeed,
      burstThickness,
      cellSize,
      clickBurst,
      colors,
      dpr,
      idleScale,
      influenceRadiusVmin,
      maxPeakScale,
      minPeakScale,
      opacity,
      releaseTime,
      rotation,
      roundness,
      shapes,
      theme,
    ]);

    return (
      <div
        ref={wrapperRef}
        className={className}
        style={{
          position: "relative",
          width,
          height,
          overflow: "hidden",
          isolation: "isolate",
          backgroundColor: backgroundColor ?? "transparent",
          ...style,
        }}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            pointerEvents: "none",
            display: "block",
          }}
        />
        <div style={{ position: "relative", zIndex: 1, width: "100%", height: "100%" }}>
          {children}
        </div>
      </div>
    );
  },
);

CursorWave.displayName = "CursorWave";

export default CursorWave;
