const turn = Math.PI * 2;
export const rippleLifetime = 1.35;

export type Point = { x: number; y: number };

export type Koi = Point & {
  heading: number;
  goal: Point;
  speed: number;
  length: number;
  phase: number;
  skin: number;
  startled: number;
  escape: number;
};

export type Ripple = Point & {
  age: number;
  strength: number;
};

const fishLayout = [
  { x: -0.36, y: -0.24, heading: 0.55, length: 0.21, skin: 0 },
  { x: 0.29, y: -0.25, heading: 2.05, length: 0.24, skin: 2 },
  { x: -0.19, y: 0.28, heading: -0.4, length: 0.17, skin: 1 },
  { x: 0.43, y: 0.19, heading: 2.8, length: 0.18, skin: 0 },
  { x: -0.55, y: 0.09, heading: -0.65, length: 0.18, skin: 2 },
  { x: 0.68, y: -0.04, heading: 2.7, length: 0.16, skin: 1 },
  { x: 0.14, y: 0.49, heading: -2.25, length: 0.2, skin: 0 },
];

function deltaAngle(current: number, target: number) {
  return Math.atan2(Math.sin(target - current), Math.cos(target - current));
}

export class PondSimulation {
  readonly koi: Koi[];
  readonly ripples: Ripple[] = [];
  private view = { x: 1, y: 1 };
  private attractor: (Point & { remaining: number }) | null = null;
  private time = 0;
  private seed = 7061;

  constructor() {
    this.koi = fishLayout.map((fish, index) => ({
      ...fish,
      speed: 0.105 + (index % 4) * 0.016,
      goal: {
        x: fish.x + Math.cos(fish.heading) * (0.52 + 0.1 * index),
        y: fish.y + Math.sin(fish.heading) * (0.52 + 0.1 * index),
      },
      phase: index * 1.59,
      startled: 0,
      escape: 0,
    }));
  }

  get elapsedTime() {
    return this.time;
  }

  setViewport(width: number, height: number) {
    const unit = Math.min(width, height);
    if (unit > 0) this.view = { x: width / unit, y: height / unit };
  }

  ripple(point: Point, strength = 0.42) {
    if (this.ripples.length >= 24) this.ripples.shift();
    this.ripples.push({ ...point, age: 0, strength });
  }

  splash(point: Point) {
    this.ripple(point, 1);
    this.attractor = { ...point, remaining: 4.2 };

    for (const fish of this.koi) {
      const dx = fish.x - point.x;
      const dy = fish.y - point.y;
      if (Math.hypot(dx, dy) < 0.24) {
        fish.startled = 0.62;
        fish.escape = Math.atan2(dy, dx);
      }
    }
  }

  private random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  private waypoint(): Point {
    const xExtent = this.view.x * 0.79 + 0.23;
    const yExtent = this.view.y * 0.79 + 0.23;
    if (this.random() < 0.45) {
      const angle = this.random() * turn;
      return { x: Math.cos(angle) * xExtent, y: Math.sin(angle) * yExtent };
    }
    return { x: (this.random() - 0.5) * this.view.x, y: (this.random() - 0.5) * this.view.y };
  }

  advance(seconds: number) {
    const dt = Math.min(seconds, 0.045);
    this.time += dt;
    if (this.attractor) {
      this.attractor.remaining -= dt;
      if (this.attractor.remaining <= 0) this.attractor = null;
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].age += dt;
      if (this.ripples[i].age > rippleLifetime) this.ripples.splice(i, 1);
    }

    for (const [index, fish] of this.koi.entries()) {
      let goal = fish.goal;
      let speed = fish.speed;

      if (fish.startled > 0) {
        fish.startled -= dt;
        goal = { x: fish.x + Math.cos(fish.escape), y: fish.y + Math.sin(fish.escape) };
        speed *= 1 + fish.startled * 4;
      } else if (this.attractor) {
        const angle = this.time * 0.85 + index * turn / this.koi.length;
        const radius = 0.13 + (index % 3) * 0.05;
        goal = { x: this.attractor.x + Math.cos(angle) * radius, y: this.attractor.y + Math.sin(angle) * radius };
        speed *= 1.4;
      } else if (Math.hypot(fish.x - goal.x, fish.y - goal.y) < 0.11) {
        goal = fish.goal = this.waypoint();
      }

      let steerX = goal.x - fish.x;
      let steerY = goal.y - fish.y;
      for (const neighbor of this.koi) {
        if (neighbor === fish) continue;
        const dx = fish.x - neighbor.x;
        const dy = fish.y - neighbor.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < 0.115) {
          const separation = (0.115 - distance) / distance * 2.9;
          steerX += dx * separation;
          steerY += dy * separation;
        }
      }

      const desired = Math.atan2(steerY, steerX) + Math.sin(this.time * 1.05 + index) * 0.085;
      const steering = Math.min(1, dt * (fish.startled > 0 ? 6.5 : 2.1));
      fish.heading += deltaAngle(fish.heading, desired) * steering;
      fish.x += Math.cos(fish.heading) * speed * dt;
      fish.y += Math.sin(fish.heading) * speed * dt;
      fish.phase += dt * (5.2 + speed * 19);
    }
  }
}
