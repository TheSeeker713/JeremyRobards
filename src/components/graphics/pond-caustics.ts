const cellSize = 17;
const padding = 3;

function hash(column: number, row: number, seed: number) {
  const bits = Math.imul(column + seed, 1597334677) ^ Math.imul(row - seed, 3812015801);
  return (Math.imul(bits ^ (bits >>> 16), 2246822519) >>> 0) / 4294967296;
}

export function createPondCaustics() {
  const layer = document.createElement("canvas");
  const context = layer.getContext("2d", { willReadFrequently: true });
  if (!context) return null;

  let frame: ImageData | undefined;
  let sunlight = new Float32Array(0);
  let columns = 0;
  let rows = 0;
  let sitesX = new Float32Array(0);
  let sitesY = new Float32Array(0);
  let lastTime = -1;

  function update(time: number, frame: ImageData) {
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const site = row * columns + column;
        const phase = hash(column, row, 13) * Math.PI * 2;
        sitesX[site] = column + 0.28 + hash(column, row, 29) * 0.44 + Math.sin(time * 0.72 + phase) * 0.25;
        sitesY[site] = row + 0.28 + hash(column, row, 47) * 0.44 + Math.cos(time * 0.91 + phase) * 0.24;
      }
    }

    // Light concentrates along the bending seams between neighboring wave cells.
    const { width, height, data } = frame;
    for (let y = 0; y < height; y++) {
      const v = y / cellSize + padding;
      const sway = Math.sin(v * 0.94 + time * 0.54) * 0.32 + Math.sin(v * 1.73 - time * 0.7) * 0.17;
      for (let x = 0; x < width; x++) {
        const u = x / cellSize + padding + sway;
        const waveY = v + Math.sin(u * 0.93 - time * 0.63) * 0.36 + Math.sin(u * 1.67 + time * 0.57) * 0.16;
        const cellX = Math.floor(u);
        const cellY = Math.floor(waveY);
        let nearest = Infinity;
        let second = Infinity;
        for (let row = cellY - 1; row <= cellY + 1; row++) {
          for (let column = cellX - 1; column <= cellX + 1; column++) {
            const site = row * columns + column;
            const dx = sitesX[site] - u;
            const dy = sitesY[site] - waveY;
            const distance = dx * dx + dy * dy;
            if (distance < nearest) {
              second = nearest;
              nearest = distance;
            } else if (distance < second) {
              second = distance;
            }
          }
        }
        const edge = second - nearest;
        const glow = Math.max(0, 1 - edge * 2.8);
        const crest = Math.max(0, 1 - edge * 5.5);
        const pixel = y * width + x;
        const shimmer = 0.72 + 0.28 * Math.sin(u * 1.81 + v * 0.83 - time * 1.05);
        data[pixel * 4 + 3] = (glow * glow * 54 + crest * 112) * shimmer * sunlight[pixel];
      }
    }
    context!.putImageData(frame, 0, 0);
  }

  return {
    resize(bed: HTMLCanvasElement) {
      const scale = Math.min(1, 270 / Math.max(bed.width, bed.height), 172 / Math.min(bed.width, bed.height));
      layer.width = Math.max(1, Math.round(bed.width * scale));
      layer.height = Math.max(1, Math.round(bed.height * scale));
      columns = Math.ceil(layer.width / cellSize) + padding * 2;
      rows = Math.ceil(layer.height / cellSize) + padding * 2;
      sitesX = new Float32Array(columns * rows);
      sitesY = new Float32Array(columns * rows);
      context.drawImage(bed, 0, 0, layer.width, layer.height);
      const bedPixels = context.getImageData(0, 0, layer.width, layer.height).data;
      frame = context.createImageData(layer.width, layer.height);
      sunlight = new Float32Array(layer.width * layer.height);
      lastTime = -1;

      for (let y = 0; y < layer.height; y++) {
        for (let x = 0; x < layer.width; x++) {
          const pixel = y * layer.width + x;
          const offset = pixel * 4;
          const luma = (bedPixels[offset] + bedPixels[offset + 1] * 2 + bedPixels[offset + 2]) / 4;
          const litStone = Math.max(0.1, Math.min(1, (luma - 18) / 82));
          const sunFalloff = 1.1 - 0.27 * x / layer.width - 0.17 * y / layer.height;
          sunlight[pixel] = litStone * sunFalloff;
          frame.data[offset] = 252;
          frame.data[offset + 1] = 237;
          frame.data[offset + 2] = 191;
        }
      }
    },

    paint(scene: CanvasRenderingContext2D, width: number, height: number, time: number) {
      if (!frame) return;
      if (time !== lastTime) {
        update(time * 1.25, frame);
        lastTime = time;
      }
      scene.save();
      scene.globalCompositeOperation = "screen";
      scene.drawImage(layer, 0, 0, width, height);
      scene.restore();
    },
  };
}
