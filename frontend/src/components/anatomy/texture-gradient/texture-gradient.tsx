"use client";

import * as React from "react";
import { fragment, VERTEX, type Shape, type Surface } from "./shader";

export type { Shape, Surface };

export type TextureGradientProps = {
  /** three to eight hex colours, in order. Start with the one text will sit on. */
  colors?: readonly string[];
  shape?: Shape;
  surface?: Surface;
  /** degrees. Turns a linear, slides a ribbon along its wave. */
  angle?: number;
  /** where a radial starts, or the height a ribbon runs at, from 0 to 1. Outside that is fine. */
  origin?: readonly [x: number, y: number];
  /** how much room the colour list takes: 1 fills the box, less is tighter */
  spread?: number;
  /** 0 holds it still */
  speed?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
};

const COMPLEMENTARY = ["#07080f", "#1f4bff", "#fff0dc", "#ff8f2b", "#e8382c", "#07080f"];

/** sRGB hex to OKLab, so the colours are blended where the middle stays bright */
function toLab(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const v = parseInt(hex.slice(at, at + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function compile(gl: WebGLRenderingContext, shape: Shape, surface: Surface) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment(shape, surface)]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "The gradient did not compile");
  return program;
}

/**
 * A gradient with a texture. Pick a colour list, a shape and a surface. It draws
 * on one canvas behind its children, stops when it is off screen, and holds one
 * frame for people who ask for less motion.
 */
export function TextureGradient({
  colors = COMPLEMENTARY,
  shape = "ribbon",
  surface = "grain",
  angle = 0,
  origin,
  spread = 1,
  speed = 1,
  className,
  style,
  children,
}: TextureGradientProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const list = colors.slice(0, 8).join();
  const [x, y] = origin ?? (shape === "radial" ? [0.9, 1.1] : [0.5, 0.5]);

  React.useEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    // without WebGL the first colour, painted behind, is the whole background
    if (!gl) return;

    const program = compile(gl, shape, surface);
    const set = (name: string) => gl.getUniformLocation(program, name);
    const corners = gl.createBuffer();
    const labs = list.split(",").map(toLab);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, "at");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    gl.uniform3fv(set("list"), labs.flat());
    gl.uniform1i(set("count"), labs.length);
    gl.uniform1f(set("angle"), (angle * Math.PI) / 180);
    gl.uniform1f(set("spread"), spread);
    gl.uniform2f(set("origin"), x, y);
    const time = set("time");

    let clock = 4;
    let last = 0;
    let frame = 0;
    let seen = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paint = () => {
      gl.uniform1f(time, clock);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    // thirty a second: nothing here moves fast enough to need more
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 30) return;
      clock += Math.min((now - last) / 1000, 0.1) * speed;
      last = now;
      paint();
    };
    const settle = () => {
      cancelAnimationFrame(frame);
      if (seen && !still.matches && speed) frame = requestAnimationFrame(loop);
    };

    const fit = new ResizeObserver(([box]) => {
      const { width, height } = box.contentRect;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio, 2);
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform1f(set("ratio"), ratio);
      gl.uniform2f(set("size"), width, height);
      paint();
    });
    const watch = new IntersectionObserver((boxes) => {
      seen = boxes.at(-1)!.isIntersecting;
      settle();
    });
    fit.observe(el);
    watch.observe(el);
    still.addEventListener("change", settle);
    return () => {
      cancelAnimationFrame(frame);
      fit.disconnect();
      watch.disconnect();
      still.removeEventListener("change", settle);
      gl.deleteBuffer(corners);
      gl.deleteProgram(program);
    };
  }, [list, shape, surface, angle, x, y, spread, speed]);

  return (
    <div className={className} style={{ position: "relative", isolation: "isolate", overflow: "hidden", background: colors[0], ...style }}>
      <canvas ref={canvas} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: -1, pointerEvents: "none" }} />
      {children}
    </div>
  );
}
