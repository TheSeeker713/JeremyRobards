import { createPondCaustics } from "./pond-caustics";
import { createPondRefraction } from "./pond-refraction";
import type { Koi, PondSimulation } from "./pond-simulation";

type View = { width: number; height: number; scale: number; ratio: number };
type Assets = { bed: HTMLImageElement; koi: HTMLImageElement[] };

function cover(context: CanvasRenderingContext2D, image: HTMLImageElement, width: number, height: number) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const fittedWidth = image.naturalWidth * scale;
  const fittedHeight = image.naturalHeight * scale;
  context.drawImage(image, (width - fittedWidth) / 2, (height - fittedHeight) / 2, fittedWidth, fittedHeight);
}

function paintKoi(context: CanvasRenderingContext2D, sprite: HTMLImageElement, fish: Koi, view: View) {
  const x = view.width / 2 + fish.x * view.scale;
  const y = view.height / 2 + fish.y * view.scale;
  const length = fish.length * view.scale;
  if (x < -length || x > view.width + length || y < -length || y > view.height + length) return;

  const width = length * sprite.naturalWidth / sprite.naturalHeight;
  context.save();
  context.translate(x, y);
  context.rotate(fish.heading + Math.PI / 2);
  if (typeof context.filter === "string") {
    context.globalAlpha = 0.25;
    context.filter = "brightness(0) blur(2px)";
    context.drawImage(sprite, -width / 2 + 2, -length / 2 + 4, width, length);
    context.filter = "none";
  }
  context.globalAlpha = 0.94;

  // The head stays steady. Progressively offset the body strips toward the tail.
  const strips = 18;
  for (let strip = 0; strip < strips; strip++) {
    const progress = strip / strips;
    const next = (strip + 1) / strips;
    const sourceY = sprite.naturalHeight * progress;
    const sourceHeight = sprite.naturalHeight * (next - progress);
    const bend = Math.max(0, (progress - 0.17) / 0.83);
    const wave = Math.sin(fish.phase - progress * 3.8) * bend * bend * length * (fish.startled > 0 ? 0.105 : 0.075);
    context.drawImage(sprite, 0, sourceY, sprite.naturalWidth, sourceHeight, -width / 2 + wave,
      -length / 2 + length * progress, width, Math.min(length * (next - progress) + 0.55, length * (1 - progress)));
  }
  context.restore();
}

export function createPondPainter(canvas: HTMLCanvasElement, assets: Assets, pond: PondSimulation) {
  const display = canvas.getContext("2d", { alpha: false });
  const scene = document.createElement("canvas");
  const sceneContext = scene.getContext("2d", { alpha: false, willReadFrequently: true });
  const bed = document.createElement("canvas");
  const bedContext = bed.getContext("2d", { alpha: false });
  if (!display || !sceneContext || !bedContext) return null;

  const refract = createPondRefraction();
  const caustics = createPondCaustics();
  let view: View = { width: 0, height: 0, scale: 0, ratio: 1 };
  return {
    resize(width: number, height: number) {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      view = { width, height, ratio, scale: Math.min(width, height) };
      for (const layer of [canvas, scene, bed]) {
        layer.width = Math.max(1, Math.round(width * ratio));
        layer.height = Math.max(1, Math.round(height * ratio));
      }
      for (const context of [display, sceneContext, bedContext]) context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (view.scale) {
        cover(bedContext, assets.bed, width, height);
        caustics?.resize(bed);
      }
      pond.setViewport(width, height);
    },

    paint() {
      if (!view.scale) return;
      sceneContext.drawImage(bed, 0, 0, view.width, view.height);
      caustics?.paint(sceneContext, view.width, view.height, pond.elapsedTime);
      for (const fish of pond.koi) paintKoi(sceneContext, assets.koi[fish.skin], fish, view);
      sceneContext.fillStyle = "rgba(21, 58, 42, 0.075)";
      sceneContext.fillRect(0, 0, view.width, view.height);
      display.drawImage(scene, 0, 0, view.width, view.height);
      refract(display, sceneContext, pond.ripples, view);
    },
  };
}
