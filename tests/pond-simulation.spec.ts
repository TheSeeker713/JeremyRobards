import { expect, test } from "@playwright/test";
import { PondSimulation } from "../src/components/graphics/pond-simulation";

test("koi travel past the camera crop and return during free swimming", () => {
  for (const [width, height] of [[500, 440], [320, 198]]) {
    const pond = new PondSimulation();
    pond.setViewport(width, height);
    const unit = Math.min(width, height);
    const outside = (fish: { x: number; y: number; length: number }) =>
      Math.abs(fish.x) > width / unit / 2 + fish.length / 2 ||
      Math.abs(fish.y) > height / unit / 2 + fish.length / 2;
    const left = new Set<number>();
    const entered = new Set<number>();
    for (let frame = 0; frame < 3000; frame++) {
      pond.advance(1 / 30);
      for (const [index, fish] of pond.koi.entries()) {
        if (outside(fish)) left.add(index);
        else if (left.has(index)) entered.add(index);
      }
    }
    expect(left.size).toBeGreaterThan(2);
    expect(entered.size).toBeGreaterThan(2);
  }
});

test("a splash emits a stronger ripple and startles nearby koi", () => {
  const pond = new PondSimulation();
  const fish = pond.koi[0];
  const splash = { x: fish.x - 0.04, y: fish.y };
  pond.ripple(splash);
  pond.splash(splash);
  expect(pond.ripples.map(({ strength }) => strength)).toEqual([0.42, 1]);
  expect(fish.startled).toBeGreaterThan(0);
  const startingX = fish.x;
  for (let frame = 0; frame < 15; frame++) pond.advance(1 / 30);
  expect(fish.x).toBeGreaterThan(startingX + 0.04);
  for (let frame = 0; frame < 45; frame++) pond.advance(1 / 30);
  expect(pond.ripples).toHaveLength(0);
});
