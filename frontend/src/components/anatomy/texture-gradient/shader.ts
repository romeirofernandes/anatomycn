export const SHAPES = ["linear", "radial", "mesh", "ribbon"] as const;
export const SURFACES = ["clean", "grain", "dither", "pixel", "halftone", "ribbed", "thread", "smoke", "metal", "silk"] as const;
export type Shape = (typeof SHAPES)[number];
export type Surface = (typeof SURFACES)[number];

export const VERTEX = "attribute vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }";

/*
  One number a pixel: its place in the colour list. The shape works it out, the
  surface bends it, and only then does it become a colour, which is why any
  surface goes on any shape. Everything is measured in CSS pixels, so a dot is
  the same size on every screen, and only the shape is given the time.
*/
export const fragment = (shape: Shape, surface: Surface) => `
precision highp float;
#define SHAPE ${SHAPES.indexOf(shape)}
#define SURFACE ${SURFACES.indexOf(surface)}
uniform vec2 size;
uniform float ratio, time, angle, spread;
uniform vec2 origin;
uniform vec3 list[8];
uniform int count;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
float cloud(vec2 p) {
  float sum = 0.0, part = 0.56;
  for (int i = 0; i < 4; i++) { sum += part * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; part *= 0.46; }
  return sum;
}

vec3 stop(float at) {
  vec3 found = list[0];
  for (int i = 0; i < 8; i++) if (float(i) <= at && i < count) found = list[i];
  return found;
}
vec3 lab(float place) {
  float at = clamp(place, 0.0, 1.0) * float(count - 1);
  float low = min(floor(at), float(count - 2));
  return mix(stop(low), stop(low + 1.0), at - low);
}
/* light falls on the colour rather than in it, so a lit red stays that red */
vec3 shade(vec3 c, float light, float shine) {
  vec3 m = vec3(c.x + 0.3963377774 * c.y + 0.2158037573 * c.z, c.x - 0.1055613458 * c.y - 0.0638541728 * c.z, c.x - 0.0894841775 * c.y - 1.291485548 * c.z);
  m = m * m * m;
  vec3 v = vec3(4.0767416621 * m.x - 3.3077115913 * m.y + 0.2309699292 * m.z, -1.2684380046 * m.x + 2.6097574011 * m.y - 0.3413193965 * m.z, -0.0041960863 * m.x - 0.7034186147 * m.y + 1.707614701 * m.z);
  v = max(v, 0.0) * light + shine;
  v = v / max(1.0, max(v.r, max(v.g, v.b)) * 0.985);
  return mix(12.92 * v, 1.055 * pow(v, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, v));
}
vec3 rgb(vec3 c) { return shade(c, 1.0, 0.0); }

/* p is in CSS pixels from the top left */
float shape(vec2 p) {
  vec2 uv = p / size;
#if SHAPE == 0
  vec2 way = vec2(cos(angle), sin(angle));
  float reach = abs(way.x) + abs(way.y);
  float bend = 0.05 * sin(dot(uv, vec2(-way.y, way.x)) * 4.2 + time * 0.42);
  return (dot(uv - 0.5, way) / reach + bend) / spread + 0.5;
#elif SHAPE == 1
  vec2 from = (uv - origin - 0.03 * vec2(sin(time * 0.31), cos(time * 0.37))) * vec2(size.x / size.y, 1.0);
  float turn = atan(from.y, from.x);
  return length(from) / (spread * length(vec2(size.x / size.y, 1.0))) + 0.025 * sin(turn * 3.0 + time * 0.4);
#elif SHAPE == 2
  float sum = 0.0, all = 0.0;
  for (int i = 0; i < 6; i++) {
    float n = float(i);
    vec2 seat = vec2(mod(n * 0.62 + 0.08, 1.0), mod(n * 0.38 + 0.12, 1.0)) * 1.2 - 0.1;
    seat += 0.09 * vec2(sin(time * 0.33 + n * 2.1), cos(time * 0.29 + n * 1.7));
    vec2 gap = (uv - seat) * vec2(min(size.x / size.y, 1.8), 1.0);
    float pull = 1.0 / pow(dot(gap, gap) + 0.035, 1.7);
    sum += pull * mod(n * 0.4 + 0.02, 1.0);
    all += pull;
  }
  return (sum / all - 0.5) / spread + 0.5;
#else
  float x = p.x / size.y;
  float middle = origin.y + 0.15 * sin(x * 2.3 + time * 0.4 + angle) + 0.045 * sin(x * 5.1 - time * 0.56);
  return (uv.y - middle) / (0.42 * spread) + 0.5;
#endif
}

vec2 slope(vec2 p) { return vec2(shape(p + vec2(1, 0)) - shape(p - vec2(1, 0)), shape(p + vec2(0, 1)) - shape(p - vec2(0, 1))) * 0.5; }
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer(vec2 a) { return bayer2(a * 0.25) / 16.0 + bayer2(a * 0.5) / 4.0 + bayer2(a); }

float folds(vec2 p) {
  vec2 q = p / size.y;
  q += 0.34 * vec2(noise(q * 1.5 + vec2(time * 0.04, 3.0)), noise(q * 1.5 + vec2(8.0, time * 0.03))) - 0.17;
  float along = q.y * 3.1 - q.x * 1.25 + 0.42 * sin(q.x * 2.2 + time * 0.12);
  float wave = 0.5 + 0.5 * sin(along * 3.6), small = 0.5 + 0.5 * sin(along * 7.9 + q.x * 2.6 + 1.0);
  return 0.72 * pow(wave, 1.4) + 0.28 * small * small;
}

vec3 colour(vec2 p) {
#if SURFACE == 1
  return rgb(lab(shape(p) + (hash(floor(p * min(ratio, 1.5))) - 0.5) * 0.2));
#elif SURFACE == 2
  vec2 cell = floor(p / 4.5);
  float at = clamp(shape((cell + 0.5) * 4.5), 0.0, 1.0) * float(count - 1);
  return rgb(stop(floor(at + bayer(cell) * 0.98 + 0.01)));
#elif SURFACE == 3
  float side = min(size.x, size.y) / 16.0;
  vec2 cell = floor(p / side);
  return rgb(lab(shape((cell + 0.5) * side) + (hash(cell) - 0.5) * 0.09));
#elif SURFACE == 4
  mat2 tilt = mat2(0.866, 0.5, -0.5, 0.866);
  float gap = 14.0, steps = float(count - 1);
  vec2 g = tilt * p / gap;
  float base = floor(clamp(shape(p), 0.0, 0.9999) * steps), ink = 0.0;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
    vec2 seat = floor(g) + vec2(i, j) + 0.5;
    float grown = clamp(clamp(shape(seat * tilt * gap), 0.0, 1.0) * steps - base, 0.0, 1.0);
    ink = max(ink, smoothstep(0.7, -0.7, (length(g - seat) - sqrt(grown) * 0.74) * gap * ratio) * step(0.004, grown));
  }
  return rgb(mix(stop(base), stop(base + 1.0), ink));
#elif SURFACE == 5
  float wide = clamp(size.x / 26.0, 42.0, 56.0), rib = p.x / wide, f = fract(rib);
  vec2 seen = vec2((floor(rib) + 0.5 + (f - 0.5) * 4.2) * wide, p.y + (f - 0.5) * wide * 1.5);
  vec3 c = lab(shape(seen));
  float edge = smoothstep(0.06, 0.0, f);
  return shade(c, 1.0 + 0.3 * edge - 0.34 * smoothstep(0.5, 1.0, f), 0.05 * edge * smoothstep(0.1, 0.6, c.x));
#elif SURFACE == 6
  float at = shape(p), steep = max(length(slope(p)), 0.00002);
  float lines = floor(0.42 * size.y * spread / 10.0);
  float off = abs(fract(at * lines) - 0.5) / (steep * lines);
  vec3 c = lab((floor(at * lines) + 0.5) / lines);
  float lit = smoothstep(0.03, 0.62, length(c - list[0]));
  float body = smoothstep(0.0, 0.12, at) * smoothstep(1.0, 0.88, at);
  float ink = smoothstep(0.6, -0.6, (off - mix(0.35, 2.9, lit)) * ratio) * body;
  return rgb(mix(list[0], c, ink));
#elif SURFACE == 7
  vec2 q = p / size.y * 2.4 + vec2(-time * 0.045, time * 0.02);
  float push = 0.6 * cloud(q * 0.6 + 4.0);
  float puff = cloud(q + push), under = cloud(q + vec2(0.0, 0.14) + push);
  float wisp = noise(q * 5.0) - 0.5;
  vec3 c = lab(shape(p + vec2(0.0, (puff - 0.5) * 0.55 + wisp * 0.025) * size.y));
  return shade(c, 1.0 + clamp((under - puff) * 3.4, -0.62, 0.3), 0.0);
#elif SURFACE == 8
  vec2 q = p / size.y * 1.9;
  float bend = noise(q + 1.8 * noise(q * 0.9 + vec2(time * 0.05, 2.0)) + 4.0);
  float turn = fract(shape(p) * 1.5 + bend * 3.2 + time * 0.012);
  vec3 c = lab(smoothstep(0.0, 1.0, clamp((turn - 0.16) / 0.68, 0.0, 1.0)));
  float hide = smoothstep(-0.35, 0.12, shape(p)) * smoothstep(1.35, 0.88, shape(p));
#if SHAPE == 3
  c = mix(list[0], c, hide);
#endif
  return rgb(c);
#elif SURFACE == 9
  float high = folds(p), step1 = size.y * 0.006;
  float lit = (high - folds(p - vec2(step1 * 0.4, step1))) / 0.006;
  float facing = clamp(lit * 0.16, -1.0, 1.0);
  vec3 c = lab(shape(p) + (high - 0.5) * 0.16);
  float ridge = pow(clamp(high * 0.72 + 0.42 * facing, 0.0, 1.0), 6.0);
  return shade(c, 1.0 + 0.62 * facing - 0.3 * (1.0 - high), 0.012 * (1.0 + facing) * high + 0.16 * ridge * smoothstep(0.12, 0.7, c.x));
#else
  return rgb(lab(shape(p)));
#endif
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  // under one step of an 8-bit screen, which is what keeps the dark parts from striping
  gl_FragColor = vec4(colour(p) + (hash(gl_FragCoord.xy) - 0.5) / 160.0, 1.0);
}
`;
