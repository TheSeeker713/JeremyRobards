import { rippleLifetime, type Ripple } from "./pond-simulation";

type View = { width: number; height: number; scale: number; ratio: number };

const cell = 3;
const padding = 12;

export function createPondRefraction() {
  let columns = 0;
  let rows = 0;
  let slopeX = new Float32Array(0);
  let slopeY = new Float32Array(0);

  return function refract(
    display: CanvasRenderingContext2D,
    scene: CanvasRenderingContext2D,
    ripples: readonly Ripple[],
    view: View,
  ) {
    if (!ripples.length) return;

    const { width, height } = scene.canvas;
    const scale = view.scale * view.ratio;
    const nextColumns = Math.ceil(width / cell) + 1;
    const nextRows = Math.ceil(height / cell) + 1;
    if (columns !== nextColumns || rows !== nextRows) {
      columns = nextColumns;
      rows = nextRows;
      slopeX = new Float32Array(columns * rows);
      slopeY = new Float32Array(columns * rows);
    }

    slopeX.fill(0);
    slopeY.fill(0);
    let left = columns;
    let top = rows;
    let right = 0;
    let bottom = 0;

    // Sum the water-surface slopes before sampling the scene so waves can interfere.
    for (const { x, y, age, strength } of ripples) {
      const centerX = width / 2 + x * scale;
      const centerY = height / 2 + y * scale;
      const front = (0.009 + age * 0.34) * scale;
      const trail = (0.033 + age * 0.041) * scale;
      const lead = (0.013 + age * 0.012) * scale;
      const extent = (front + lead) / 0.98;
      const xMin = Math.max(0, Math.floor((centerX - extent) / cell));
      const yMin = Math.max(0, Math.floor((centerY - extent) / cell));
      const xMax = Math.min(columns - 1, Math.ceil((centerX + extent) / cell));
      const yMax = Math.min(rows - 1, Math.ceil((centerY + extent) / cell));
      const fade = Math.max(0, 1 - age / rippleLifetime) ** 2;
      const amplitude = strength * fade * (1 - Math.exp(-age * 43));
      const frequency = Math.PI * 2 / ((0.024 + age * 0.005) * scale);

      left = Math.min(left, xMin);
      top = Math.min(top, yMin);
      right = Math.max(right, xMax);
      bottom = Math.max(bottom, yMax);

      for (let row = yMin; row <= yMax; row++) {
        const dy = row * cell - centerY;
        for (let column = xMin; column <= xMax; column++) {
          const dx = column * cell - centerX;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 0.5) continue;

          const radialX = dx / distance;
          const radialY = dy / distance;
          const drift = 1 + 0.022 * radialX + 0.013 * (radialX * radialX - radialY * radialY);
          const offset = distance * drift - front;
          const envelope = 1 - Math.abs(offset) / (offset < 0 ? trail : lead);
          if (envelope <= 0) continue;

          const wave = Math.sin(offset * frequency) * envelope ** 2 * amplitude;
          const slope = wave * Math.min(1, distance / (0.019 * scale));
          const index = row * columns + column;
          slopeX[index] += radialX * slope;
          slopeY[index] += radialY * slope;
        }
      }
    }

    const xStart = left * cell;
    const yStart = top * cell;
    const xEnd = Math.min(width, right * cell);
    const yEnd = Math.min(height, bottom * cell);
    if (xStart >= xEnd || yStart >= yEnd) return;

    const sourceX = Math.max(0, xStart - padding);
    const sourceY = Math.max(0, yStart - padding);
    const sourceWidth = Math.min(width, xEnd + padding) - sourceX;
    const sourceHeight = Math.min(height, yEnd + padding) - sourceY;
    const source = scene.getImageData(sourceX, sourceY, sourceWidth, sourceHeight).data;
    const sourcePixels = new Uint32Array(source.buffer);
    const output = display.createImageData(xEnd - xStart, yEnd - yStart);
    const outputPixels = new Uint32Array(output.data.buffer);
    const displacement = scale * 0.013;
    let pixel = 0;

    for (let y = yStart; y < yEnd; y++) {
      const row = Math.floor(y / cell);
      const fy = y / cell - row;

      for (let x = xStart; x < xEnd; x++, pixel += 4) {
        const column = Math.floor(x / cell);
        const fx = x / cell - column;
        const index = row * columns + column;
        const sx = interpolate(slopeX, index, columns, fx, fy);
        const sy = interpolate(slopeY, index, columns, fx, fy);
        const localX = x - sourceX;
        const localY = y - sourceY;
        if (Math.abs(sx) + Math.abs(sy) < 0.0005) {
          outputPixels[pixel / 4] = sourcePixels[localY * sourceWidth + localX];
          continue;
        }

        const sampleX = clamp(localX + clamp(sx * displacement, -padding, padding), 0, sourceWidth - 1);
        const sampleY = clamp(localY + clamp(sy * displacement, -padding, padding), 0, sourceHeight - 1);
        const x0 = Math.floor(sampleX);
        const y0 = Math.floor(sampleY);
        const x1 = Math.min(x0 + 1, sourceWidth - 1);
        const y1 = Math.min(y0 + 1, sourceHeight - 1);
        const tx = sampleX - x0;
        const ty = sampleY - y0;
        const upper = (y0 * sourceWidth + x0) * 4;
        const lower = (y1 * sourceWidth + x0) * 4;
        const stride = (x1 - x0) * 4;
        const light = clamp((sx * -0.65 - sy * 0.76) * 0.28, -0.22, 0.22);
        const reflection = Math.max(0, light) * 18;

        for (let channel = 0; channel < 3; channel++) {
          const a = source[upper + channel] * (1 - tx) + source[upper + stride + channel] * tx;
          const b = source[lower + channel] * (1 - tx) + source[lower + stride + channel] * tx;
          output.data[pixel + channel] = (a * (1 - ty) + b * ty) * (1 + light) + reflection;
        }
        output.data[pixel + 3] = 255;
      }
    }

    display.putImageData(output, xStart, yStart);
  };
}

function interpolate(field: Float32Array, index: number, stride: number, x: number, y: number) {
  const upper = field[index] * (1 - x) + field[index + 1] * x;
  const lower = field[index + stride] * (1 - x) + field[index + stride + 1] * x;
  return upper * (1 - y) + lower * y;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
