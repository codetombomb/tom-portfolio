import { touchMode } from "./touch";
import { gates, type Flight } from "./flight";
type Brush = CanvasRenderingContext2D;
const cyan = "#26edff",
  pink = "#ff35ea",
  lime = "#adff17";
const horizon = 210;
function lens(s: Flight) {
  return reduced ? 530 : 530 - 75 * s.thrust;
}

function bank(s: Flight) {
  return reduced ? 0 : s.vx * 0.006;
}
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
    (2 * Math.atan(270 / 530) * 180) / Math.PI,
    16 / 9,
    0.1,
    220,
  );
  camera.setViewOffset(960, 540, 0, 270 - horizon, 960, 540);
  const material = new T.MeshBasicNodeMaterial();
  const pulse = uv()
    .x.mul(62.832)
    .add(time.mul(reduced ? 0 : 3))
    .sin()
    .mul(0.5)
    .add(0.5);
  const cells = uv().mul(180).floor();
  const sparkle = cells.x.mul(13).add(cells.y.mul(73)).sin().mul(315.7).fract();
  const neon = mix(color(0xa200da), color(0xff3de4), pulse);
  material.colorNode = mix(neon, color(0xffefff), sparkle.pow(7));
  material.transparent = true;
  material.opacity = 0.85;
  material.depthWrite = false;
  material.fog = false;
  const geometry = new T.TorusGeometry(4, 0.48, 6, 10);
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
      camera.zoom = lens(s) / 530;
      camera.rotation.z = bank(s);
      camera.updateProjectionMatrix();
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
  height: 5 + ((i * 43 + i * i * 7) % 17),
  z: i * 0.85,
  width: 2 + (i % 5),
}));
const streaks = Array.from({ length: 150 }, (_, i) => ({
  x: Math.sin(i * 37) * 18,
  y: Math.cos(i * 37) * 12,
  z: i * 2.71,
}));

function drawCity(c: Brush, s: Flight) {
  const sky = c.createRadialGradient(480, horizon, 0, 480, horizon, 510);
  sky.addColorStop(0, "#ff90ff");
  sky.addColorStop(0.035, "#ab20d9");
  sky.addColorStop(0.18, "#362078");
  sky.addColorStop(0.57, "#090c30");
  sky.addColorStop(1, "#010317");
  c.fillStyle = sky;
  c.fillRect(-80, -80, 1120, 700);
  const offset = (s.z - 8 + 195.5) % 195.5;
  for (let i = 229; i >= 0; i--) {
    const t = towers[(i + Math.ceil(offset / 0.85)) % 230];
    const z = (t.z - offset + 195.5) % 195.5;
    if (z < 3) continue;
    const k = lens(s) / z;
    const x = 480 + (t.x - s.x) * k;
    const y = horizon + (s.y + 20 - t.height) * k;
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
    const k = lens(s) / (2 + ((p.z - s.z + 520) % 52));
    const x = p.x * k,
      y = p.y * k;
    const length = s.fast && !reduced ? 1.44 : 1.13;
    c.strokeStyle = p.x > 0 && p.y > 0 ? "#ff34f99a" : "#32caff77";
    c.beginPath();
    c.moveTo(480 + x, horizon + y);
    c.lineTo(480 + x * length, horizon + y * length);
    c.stroke();
  }
}

function drawGates(c: Brush, s: Flight, gpu: boolean) {
  for (let i = gates.length - 1; i >= 0; i--) {
    const g = gates[i];
    const depth = g.z - s.z + 8;
    if (depth < 2 || depth > 203) continue;
    const k = lens(s) / depth;
    c.save();
    c.translate(480 + (g.x - s.x) * k, horizon - (g.y - s.y) * k);
    c.beginPath();
    for (let j = 0; j < 10; j++) {
      const angle = (j * Math.PI) / 5;
      c.lineTo(4 * k * Math.cos(angle), 4 * k * Math.sin(angle));
    }
    c.closePath();
    c.shadowBlur = Math.min(26, k * 1.4);
    c.shadowColor = pink;
    c.lineWidth = k * 1.12;
    c.strokeStyle = "#f300ff99";
    c.stroke();
    if (!gpu) {
      c.strokeStyle = "#ff69f8";
      c.lineWidth = k * 0.85;
      c.stroke();
      c.lineWidth = k * 0.07;
      c.strokeStyle = "#fff3ff";
      c.stroke();
    }
    c.restore();
  }
}

// Draw the active pickup above distant rings so its lettering stays readable.
function drawToken(c: Brush, s: Flight) {
  const gate = gates[s.next];
  if (!gate?.token) return;
  const k = lens(s) / (gate.z - s.z + 8);
  c.save();
  c.translate(480, horizon);
  c.rotate(bank(s));
  c.translate((gate.x - s.x) * k, (s.y - gate.y) * k);
  c.shadowBlur = 18;
  c.shadowColor = "#ffb000";
  c.transform(1, -0.09, -0.22, 1, 0, 0);
  c.fillStyle = "#a95800";
  c.fillRect(-k, -k, 2*k, 2.24*k);
  c.fillStyle = "#ffcd22";
  c.fillRect(-k, -k, 2 * k, 2 * k);
  c.strokeStyle = "#fffac0";
  c.lineWidth = k * 0.12;
  c.strokeRect(-k, -k, 2 * k, 2 * k);
  text(c, 0, k * 0.24, gate.token, k * 0.8, "#38173b");
  c.restore();
}

const flyer = new Image();
flyer.src = "flying-tom.png";

function drawJet(c: Brush, x: number, strength: number, seconds: number) {
  c.save();
  c.translate(x, 217);
  c.rotate(-Math.sign(x) * 0.21);
  c.globalCompositeOperation = "lighter";
  c.shadowColor = pink;
  c.shadowBlur = 18;
  const length = 90 + strength * 85;
  const flame = c.createLinearGradient(0, 0, 0, length);
  flame.addColorStop(0, "#fff5ff");
  flame.addColorStop(0.2, "#ff39ed");
  flame.addColorStop(1, "#ff00ca00");
  c.fillStyle = flame;
  for (let i = -5; i <= 5; i++) {
    const flicker = Math.sin(seconds * 26 + i * 13);
    c.fillRect(i * 3, Math.abs(i), 3, length * (1 - Math.abs(i) / 7 + flicker * 0.1));
  }
  c.restore();
}

function pilot(c: Brush, s: Flight, seconds: number) {
  if (!flyer.naturalWidth) return;
  c.save();
  const progress = reduced ? 0 : Math.min(1, s.departure / 0.84);
  const distance = 8 + 540 * progress ** 3;
  const perspective = 8 / distance;
  const arc = Math.sin(progress * Math.PI);
  c.translate(480 + 88 * arc, horizon + (50 + Math.sin(seconds * 3) * 3) * perspective - 65 * arc);
  c.scale(perspective, perspective);
  c.globalAlpha = Math.min(1, (1 - progress) * 6);
  if (!reduced) {
    c.rotate(s.vx * 0.024 * perspective + arc * 0.48);
    const scale = 1 - s.thrust * 0.08;
    c.scale(scale, scale);
  }
  // Keep the two nozzles anchored to the soles as the pilot banks.
  c.drawImage(flyer, -192, 0, 384, 256);
  const power = s.thrust + arc * 5;
  drawJet(c, -60, power, seconds);
  drawJet(c, 43, power, seconds);
  c.restore();
}

export function drawFlight(
  city: Brush,
  hud: Brush,
  s: Flight,
  gpu: boolean,
  seconds: number,
) {
  city.save();
  city.translate(480, horizon);
  city.rotate(bank(s));
  city.translate(-480, -horizon);
  drawCity(city, s);
  drawTerminals(city, s, reduced ? 0 : seconds);
  drawGates(city, s, gpu);
  city.restore();
  hud.clearRect(0, 0, 960, 540);
  drawToken(hud, s);
  pilot(hud, s, reduced ? 0 : seconds);
  hud.fillStyle = "#05001c22";
  for (let y = 0; y < 540; y += 3) hud.fillRect(0, y, 960, 1);
  hud.fillStyle = "#05031a99";
  hud.fillRect(0, 0, 960, 43);
  text(hud, 37, 31, "02", 29, "#fff5ce");
  text(hud, 208, 30, "ENTER THE MACHINE", 24, lime);
  text(hud, 866, 30, "</> " + s.code + " / 6", 23, lime);
  hud.fillStyle = lime;
  hud.fillRect(17, 40, Math.min(926, (926 * s.z) / 374), 3);
  hud.save();
  hud.transform(1,0,-0.32,1,163,0);
  text(hud, 54, 516, "BOOST", 19, "white");
  for (let i = 0; i < 10; i++) {
    hud.fillStyle = i < s.boost * 10 ? cyan : "#393057";
    hud.fillRect(96 + i * 17, 502, 14, 14);
  }
  hud.restore();
  if (s.flash > 0 && !s.done)
    text(hud, 480, 112, s.message, 26, s.message === "MISS" ? pink : lime);
  if (!s.started && !s.done) {
    hud.fillStyle = "#060320df";
    hud.fillRect(628, 488, 320, 38);
    text(hud, 788, 513, touchMode() ? "B  ▸  LAUNCH FLIGHT" : "ENTER  ▸  LAUNCH FLIGHT", 19, lime);
  }
  if (s.done) {
    text(hud, 480, 81, s.hits + "/12 RINGS   " + s.code + "/6 CODE", 19, "white");
    const fade = reduced ? s.departure : Math.max(0, (s.departure - 0.72) / 0.28);
    hud.fillStyle = "rgba(255,235,210," + fade + ")";
    hud.fillRect(0, 0, 960, 540);
  }
}

// Side panels recede with the skyline while the glyphs move independently.
function drawTerminals(c: Brush, s: Flight, seconds: number) {
  const glyphs = ["</>", "{ }", "01", "=>", "JS", "[]"];
  for (let i = 0; i < 18; i++) {
    const depth = (i * 10 + 22 - s.z + 540) % 180;
    if (depth < 6) continue;
    const side = i % 2 ? 1 : -1;
    const scale = lens(s) / depth;
    const x = 480 + (side * 15 - s.x) * scale;
    const y = horizon + (s.y - 5 - i % 4) * scale;
    if (x < -120 || x > 1080) continue;
    c.save();
    c.translate(x, y);
    c.transform(scale / 15, -side * scale / 55, 0, scale / 15, 0, 0);
    c.globalAlpha = Math.min(0.94, 32 / depth);
    c.fillStyle = "#01152be6";
    c.fillRect(-50, -66, 100, 132);
    c.strokeStyle = cyan;
    c.strokeRect(-50, -66, 100, 132);
    c.fillStyle = cyan;
    c.fillRect(-50, -59, 100, 2);
    for (let row = 0; row < 12; row++) {
      const line = (row + Math.floor(seconds * 5) + i) % 13;
      text(c, -39, row * 9 - 44, line.toString(16), 8, lime);
      text(c, 39, row * 9 - 44, String(line % 2), 8, cyan);
    }
    text(c, 0, 5, glyphs[i % 6], 28, side > 0 ? pink : lime);
    text(c, 0, 32, "SYS_" + (10 + i), 10, cyan);
    c.restore();
  }
}
