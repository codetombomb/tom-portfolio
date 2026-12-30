import Phaser from "phaser";

type Canvas = Phaser.GameObjects.Graphics;
const { Between } = Phaser.Math;

// All positions use the original panorama's pixels, including the laptop tilt.
export function addAmbience(scene: Phaser.Scene, backdrop: Phaser.GameObjects.Image) {
  const effects = scene.add.graphics();
  effects.setScale(backdrop.scaleX);
  effects.setScrollFactor(backdrop.scrollFactorX, 1);

  const dust = Array.from({ length: 76 }, () => ({
    x: Between(95, 2070),
    y: Between(155, 380),
    phase: Math.random() * Math.PI * 2,
    speed: Between(5, 13),
  }));
  const sparks = Array.from({ length: 18 }, () => ({
    vx: Between(-210, 210),
    vy: Between(-170, 20),
    delay: Math.random() * 0.13,
  }));

  function draw(timeMs: number) {
    const seconds = timeMs / 1000;
    effects.clear();
    drawLights(effects, seconds);
    drawLaptop(effects, seconds);
    drawWindows(effects, seconds);

    for (const mote of dust) {
      const x = mote.x + Math.sin(mote.phase + seconds * 0.6) * 18;
      const y = 390 - ((mote.y + seconds * mote.speed) % 235);
      const brightness = 0.35 + 0.3 * Math.sin(seconds + mote.phase);
      effects.fillStyle(0xffefad, brightness).fillRect(x, y, 3, 3);
    }

    // Gravity bends each spark downward from the engine on the lift.
    for (const spark of sparks) {
      const age = seconds % 3.7 - spark.delay;
      if (age < 0 || age > 0.55) continue;
      const x = 1115 + spark.vx * age;
      const y = 458 + spark.vy * age + 480 * age * age;
      const color = age < 0.19 ? 0xfff9ce : 0xffaa39;
      effects.lineStyle(3, color, 1 - age / 0.55);
      effects.lineBetween(x, y, x + spark.vx * 0.028, y + (spark.vy + 960 * age) * 0.028);
    }
  }

  scene.events.on("update", draw);
  scene.events.once("shutdown", () => scene.events.off("update", draw));
}

function drawLights(canvas: Canvas, seconds: number) {
  const bulbs = [219, 960, 1665];
  bulbs.forEach((x, index) => {
    const cycle = (seconds + index * 2.3) % 7.5;
    const dim = cycle < 0.1 || (cycle > 0.2 && cycle < 0.27);
    if (dim) {
      canvas.fillStyle(0x351535, 0.6).fillRect(x, 89, 291, 19);
    } else {
      canvas.fillStyle(0xffb668, 0.08).fillRect(x - 9, 83, 309, 31);
      canvas.fillStyle(0xfff5cc, 0.55).fillRect(x, 94, 291, 6);
    }
  });
}

function drawLaptop(canvas: Canvas, seconds: number) {
  const widths = [30, 18, 43, 26, 36, 12, 41, 22];
  const scroll = Math.floor(seconds * 3);
  for (let row = 0; row < 6; row++) {
    const line = (scroll + row) % widths.length;
    const indent = (line % 3) * 5;
    const x = 2039 - row * 2 + indent;
    const y = 435 + row * 5;
    canvas.fillStyle(0x71ff97, 0.9).fillRect(x, y, widths[line], 2);
  }
  if (seconds % 1 < 0.55) {
    canvas.fillStyle(0xbaffad).fillRect(2025, 465, 6, 4);
  }
}

function drawWindows(canvas: Canvas, seconds: number) {
  const windows = [[125, 292], [284, 309], [721, 279], [887, 307],
    [1065, 267], [1161, 302], [1451, 300], [1622, 280], [1817, 315], [2026, 319]];
  windows.forEach(([x, y], index) => {
    const phase = seconds * (0.6 + index * 0.08) + index * 7;
    if (Math.sin(phase) > 0.2) {
      canvas.fillStyle(0xffce7a, 0.85).fillRect(x, y, 5, 6);
    }
  });
}
