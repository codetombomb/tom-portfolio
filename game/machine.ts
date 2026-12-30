import { gates, type Flight } from "./flight";
type Brush = CanvasRenderingContext2D;
const cyan = "#26edff",
  pink = "#ff35ea",
  lime = "#adff17";
const focal = 425;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// The camera follows eight units behind the pilot. Both renderers share this projection.
export async function createGPU(canvas: HTMLCanvasElement) {
  const [T, { time, uv, color, mix }] = await Promise.all([
    import("three/webgpu"),
    import("three/tsl"),
  ]);
  const renderer = new T.WebGPURenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  await renderer.init();
  renderer.setSize(960, 540, false);
  renderer.setClearColor(0, 0);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(
    (2 * Math.atan(270 / focal) * 180) / Math.PI,
    16 / 9,
    0.1,
    220,
  );
  const material = new T.MeshBasicNodeMaterial();
  const pulse = uv()
    .x.mul(62.832)
    .add(time.mul(reduced ? 0 : 3))
    .sin()
    .mul(0.5)
    .add(0.5);
  material.colorNode = mix(color(0xb900f7), color(0xff80ed), pulse);
  material.fog = false;
  const geometry = new T.TorusGeometry(4, 0.32, 6, 10);
  const edges = new T.EdgesGeometry(geometry, 12);
  const wire = new T.LineBasicMaterial({ color: 0xffdeff });
  // Merge the skyline into one wireframe draw call.
  const buildings = new T.BufferGeometry();
  const vertices: number[] = [];
  const box = new T.BoxGeometry();
  const outline = new T.EdgesGeometry(box);
  for (let block = 0; block < 4; block++) {
    for (const tower of towers) {
      const points = outline.attributes.position;
      for (let i = 0; i < points.count; i++) {
        vertices.push(
          tower.x + points.getX(i) * tower.width,
          -20 + (points.getY(i) + 0.5) * tower.height,
          -block * 195.5 - tower.z + points.getZ(i) * tower.width,
        );
      }
    }
  }
  box.dispose();
  outline.dispose();
  buildings.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  const skyline = new T.LineBasicMaterial({
    color: 0x00ecff,
    transparent: true,
    opacity: 0.38,
  });
  scene.fog = new T.FogExp2(0x060332, 0.015);
  scene.add(new T.LineSegments(buildings, skyline));
  const hoops = gates.map((g) => {
    const mesh = new T.Mesh(geometry, material);
    mesh.add(new T.LineSegments(edges, wire));
    mesh.position.set(g.x, g.y, -g.z);
    scene.add(mesh);
    return mesh;
  });
  return {
    render(s: Flight) {
      camera.position.set(s.x, s.y, 8 - s.z);
      hoops.forEach((h, i) => (h.visible = gates[i].z - s.z < 195));
      renderer.render(scene, camera);
    },
    dispose() {
      for (const item of [
        geometry,
        edges,
        material,
        wire,
        buildings,
        skyline,
        renderer,
      ])
        item.dispose();
    },
  };
}

function text(
  c: Brush,
  x: number,
  y: number,
  value: string,
  size: number,
  ink: string,
) {
  c.fillStyle = ink;
  c.font = "italic 900 " + size + "px monospace";
  c.textAlign = "center";
  c.fillText(value, x, y);
}

const towers = Array.from({ length: 230 }, (_, i) => ({
  x: (i % 2 ? 1 : -1) * (14 + ((i * 37) % 71)),
  height: 4 + ((i * i * 7 + i * 11) % 29),
  z: i * 0.85,
  width: 2 + (i % 5),
}));
const streaks = Array.from({ length: 150 }, (_, i) => ({
  x: Math.sin(i * 37) * 18,
  y: Math.cos(i * 37) * 12,
  z: i * 2.71,
}));

function drawCity(c: Brush, s: Flight) {
  const sky = c.createRadialGradient(480, 266, 0, 480, 266, 510);
  sky.addColorStop(0, "#ff90ff");
  sky.addColorStop(0.035, "#ab20d9");
  sky.addColorStop(0.18, "#362078");
  sky.addColorStop(0.57, "#090c30");
  sky.addColorStop(1, "#010317");
  c.fillStyle = sky;
  c.fillRect(0, 0, 960, 540);
  const offset = (s.z - 8 + 195.5) % 195.5;
  for (let i = 229; i >= 0; i--) {
    const t = towers[(i + Math.ceil(offset / 0.85)) % 230];
    const z = (t.z - offset + 195.5) % 195.5;
    if (z < 3) continue;
    const k = focal / z;
    const x = 480 + (t.x - s.x) * k;
    const y = 270 + (s.y + 20 - t.height) * k;
    const w = t.width * k;
    if (x + w < 0 || x - w > 960 || y > 540) continue;
    c.globalAlpha = Math.min(1, 1.3 - z / 170);
    c.fillStyle = "#041432";
    c.strokeStyle = i % 8 ? "#13bce8" : "#c447ff";
    c.lineWidth = 1;
    c.fillRect(x - w / 2, y, w, 620);
    c.strokeRect(x - w / 2, y, w, 620);
    c.strokeRect(x - w * 0.31, y - 0.35 * w, w * 0.62, w * 0.35);
    c.fillStyle = i % 5 ? "#0079aa" : "#18ffc6";
    for (let row = 0; row < 22; row++) {
      const py = y + row * k;
      if (py > 540) break;
      c.fillRect(
        x - w * 0.4,
        py,
        w * (0.2 + ((row + i) % 4) * 0.15),
        Math.max(1, k * 0.14),
      );
    }
    if (w > 50 && i % 3 === 0) text(c, x, y + w, "</>", w * 0.35, lime);
  }
  c.globalAlpha = 1;
  for (const p of streaks) {
    const k = focal / (2 + ((p.z - s.z + 520) % 52));
    const x = p.x * k,
      y = p.y * k;
    const length = s.fast && !reduced ? 1.44 : 1.13;
    c.strokeStyle = p.x > 0 && p.y > 0 ? "#ff34f99a" : "#32caff77";
    c.beginPath();
    c.moveTo(480 + x, 270 + y);
    c.lineTo(480 + x * length, 270 + y * length);
    c.stroke();
  }
}

function drawGates(c: Brush, s: Flight, gpu: boolean) {
  for (let i = gates.length - 1; i >= 0; i--) {
    const g = gates[i];
    const depth = g.z - s.z + 8;
    if (depth < 2 || depth > 203) continue;
    const k = focal / depth;
    c.save();
    c.translate(480 + (g.x - s.x) * k, 270 - (g.y - s.y) * k);
    c.beginPath();
    for (let j = 0; j < 10; j++) {
      const angle = (j * Math.PI) / 5;
      c.lineTo(4 * k * Math.cos(angle), 4 * k * Math.sin(angle));
    }
    c.closePath();
    c.shadowBlur = Math.min(26, k * 1.4);
    c.shadowColor = pink;
    c.lineWidth = k * 0.76;
    c.strokeStyle = "#f300ff99";
    c.stroke();
    if (!gpu) {
      c.strokeStyle = "#ff69f8";
      c.lineWidth = k * 0.5;
      c.stroke();
      c.lineWidth = k * 0.07;
      c.strokeStyle = "#fff3ff";
      c.stroke();
    }
    if (g.token && i === s.next) {
      c.shadowColor = "#ffb000";
      c.fillStyle = "#ffcd22";
      c.fillRect(-k, -k, 2 * k, 2 * k);
      c.strokeStyle = "#fffac0";
      c.lineWidth = k * 0.12;
      c.strokeRect(-k, -k, 2 * k, 2 * k);
      text(c, 0, k * 0.24, g.token, k * 0.8, "#38173b");
    }
    c.restore();
  }
}

// Pixel pilot seen from behind. The boots and arms bank independently of the camera.
function pilot(c: Brush, s: Flight, t: number) {
  c.save();
  c.translate(480, 356 + (reduced ? 0 : Math.sin(t * 4) * 3));
  c.rotate(reduced ? 0 : s.vx * 0.024);
  c.scale(4, 4);
  const block = (x: number, y: number, w: number, h: number, ink: string) => {
    c.fillStyle = ink;
    c.fillRect(x, y, w, h);
  };
  const black = "#100b21",
    violet = "#39254e",
    skin = "#f89963";
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    c.translate(4, 7);
    c.rotate(-0.26 + sign * s.vy * 0.012);
    block(-1, 0, 9, 21, cyan);
    block(-1, 0, 8, 19, black);
    for (let j = 0; j < 4; j++) {
      block(0, j * 4, 5, 2, violet);
      block(1, j * 4, 3, 1, "#75508a");
    }
    block(-2, 13, 10, 10, black);
    block(-1, 14, 8, 7, violet);
    block(0, 15, 6, 5, black);
    block(-1, 12, 6, 1, "#fff4ff");
    c.shadowColor = pink;
    c.shadowBlur = 16;
    block(0, 18, 5, s.fast ? 36 : 19, pink);
    block(1, 18, 2, s.fast ? 26 : 11, "#fff1ff");
    c.restore();
    c.save();
    c.scale(sign, 1);
    c.translate(5, 0);
    c.rotate(0.32 + sign * s.vx * 0.012);
    block(0, -3, 25, 6, black);
    block(0, -2, 26, 4, skin);
    block(1, -2, 16, 1, "#ffe1a4");
    block(2, -2, 4, 4, "#106051");
    block(4, -1, 4, 2, "#ed3f49");
    block(9, 0, 3, 2, "#291638");
    block(17, -3, 4, 6, black);
    block(18, -2, 1, 1, "white");
    block(24, 0, 4, 2, skin);
    c.restore();
  }
  block(-8, -3, 16, 14, black);
  block(-6, 4, 12, 3, violet);
  for (let x = -6; x <= 6; x += 3) block(x, 9, 2, 1, "#eee8ff");
  block(-6, -10, 12, 11, black);
  block(-4, -11, 8, 2, violet);
  for (let i = 0; i < 15; i++) {
    const wave = Math.round(Math.sin(i / 3 + t * 6) * 1.4);
    block(-5 - i, -8 + wave, 4, Math.ceil((16 - i) * 0.64), black);
    block(-5 - i, -7 + wave, 3, 1, violet);
    block(-4 - i, -5 + wave, 3, 1, lime);
  }
  c.restore();
}

export function drawFlight(
  city: Brush,
  hud: Brush,
  s: Flight,
  gpu: boolean,
  seconds: number,
) {
  drawCity(city, s);
  drawGates(city, s, gpu);
  hud.clearRect(0, 0, 960, 540);
  pilot(hud, s, reduced ? 0 : seconds);
  hud.fillStyle = "#05001c22";
  for (let y = 0; y < 540; y += 3) hud.fillRect(0, y, 960, 1);
  hud.fillStyle = "#080720db";
  hud.fillRect(0, 0, 960, 43);
  text(hud, 37, 31, "02", 29, "#fff5ce");
  text(hud, 208, 30, "ENTER THE MACHINE", 24, lime);
  text(hud, 866, 30, "</> " + s.code + " / 6", 23, lime);
  hud.fillStyle = lime;
  hud.fillRect(17, 40, Math.min(926, (926 * s.z) / 374), 3);
  text(hud, 54, 516, "BOOST", 19, "white");
  for (let i = 0; i < 10; i++) {
    hud.fillStyle = i < s.boost * 10 ? cyan : "#393057";
    hud.fillRect(96 + i * 17, 502, 14, 14);
  }
  if (s.flash > 0)
    text(hud, 480, 112, s.message, 26, s.message === "MISS" ? pink : lime);
  if (!s.started || s.done) {
    hud.fillStyle = "#05041cec";
    hud.fillRect(193, 115, 574, 76);
    const title = s.done
      ? "FLIGHT COMPLETE   " + s.hits + "/12 RINGS   " + s.code + "/6 CODE"
      : "FLY THROUGH THE RINGS";
    const hint = s.done
      ? "R  REPLAY      ESC  TITLE"
      : "ENTER  LAUNCH     WASD  STEER     SPACE  BOOST";
    text(hud, 480, 148, title, 22, lime);
    text(hud, 480, 175, hint, 16, "white");
  }
}
