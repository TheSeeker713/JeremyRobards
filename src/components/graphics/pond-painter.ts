import type { Koi, PondSimulation, Ripple } from "./pond-simulation";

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

function paintRipple(context: CanvasRenderingContext2D, scene: HTMLCanvasElement, ripple: Ripple, view: View) {
  const x = view.width / 2 + ripple.x * view.scale;
  const y = view.height / 2 + ripple.y * view.scale;
  const age = ripple.age;
  const opacity = (1 - age / 1.35) ** 1.8 * ripple.strength;
  const outer = view.scale * (0.013 + age * 0.36);
  const width = Math.max(1.1, view.scale * (0.008 + age * 0.006));

  for (let crest = 0; crest < 2; crest++) {
    const radius = outer - crest * width * 3.7;
    if (radius < width * 1.5) continue;
    const power = opacity * (crest === 0 ? 1 : 0.55);
    const refraction = 1 + Math.min(0.2, (width / radius) * 0.7) * power;

    context.save();
    context.beginPath();
    context.arc(x, y, radius + width, 0, Math.PI * 2);
    context.arc(x, y, Math.max(0, radius - width), 0, Math.PI * 2);
    context.clip("evenodd");
    context.translate(x, y);
    context.scale(refraction, refraction);
    context.translate(-x, -y);
    context.drawImage(scene, 0, 0, view.width, view.height);
    context.restore();

    const shine = context.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
    shine.addColorStop(0, `rgba(231,255,235,${power * 0.68})`);
    shine.addColorStop(0.52, `rgba(178,216,187,${power * 0.11})`);
    shine.addColorStop(1, `rgba(8,28,22,${power * 0.52})`);
    context.strokeStyle = shine;
    context.lineWidth = width * 0.55;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.stroke();
  }
}

export function createPondPainter(canvas: HTMLCanvasElement, assets: Assets, pond: PondSimulation) {
  const display = canvas.getContext("2d", { alpha: false });
  const scene = document.createElement("canvas");
  const sceneContext = scene.getContext("2d", { alpha: false });
  const bed = document.createElement("canvas");
  const bedContext = bed.getContext("2d", { alpha: false });
  if (!display || !sceneContext || !bedContext) return null;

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
      if (view.scale) cover(bedContext, assets.bed, width, height);
      pond.setViewport(width, height);
    },

    paint() {
      if (!view.scale) return;
      sceneContext.drawImage(bed, 0, 0, view.width, view.height);
      for (const fish of pond.koi) paintKoi(sceneContext, assets.koi[fish.skin], fish, view);
      sceneContext.fillStyle = "rgba(21, 58, 42, 0.075)";
      sceneContext.fillRect(0, 0, view.width, view.height);
      display.drawImage(scene, 0, 0, view.width, view.height);
      for (const ripple of pond.ripples) paintRipple(display, scene, ripple, view);
    },
  };
}
