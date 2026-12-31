import { clearTouch, flightControls, takeAction, takeReset, touch } from "./touch";
import { drawFlight, createGPU } from "./machine";

const route = [
  [0,0], [4,2], [7,0], [3,-3], [-2,-2], [-6,2],
  [-4,4], [1,1], [6,-2], [2,-4], [-3,0], [0,3],
];
const tokens = ["JS","RB","SQL","API","CSS","TS"];
export const gates = route.map(([x,y],i) => ({
  x, y, z: 10 + i*32, token: i%2 === 0 ? tokens[i/2] : "",
}));

function initialState() {
  return { x:0, y:0, z:0, vx:0, vy:0, boost:1, thrust:0, fast:false, next:0,
    hits:0, code:0, flash:0, message:"", started:false, done:false, departure:0 };
}
export type Flight = ReturnType<typeof initialState>;

export function advance(s:Flight, keys:Set<string>, dt:number, stick = { x: 0, y: 0, held: false }) {
  if (!s.started || s.done) return;
  const axis = (a:string,b:string) => Number(keys.has(a) || keys.has(b));
  const horizontal = stick.x || axis("ArrowRight","KeyD") - axis("ArrowLeft","KeyA");
  const vertical = stick.y || axis("ArrowUp","KeyW") - axis("ArrowDown","KeyS");
  const response = 1-Math.exp(-10*dt);
  s.vx += (horizontal*10-s.vx)*response;
  s.vy += (vertical*10-s.vy)*response;
  s.x = Math.max(-9,Math.min(9,s.x+s.vx*dt));
  s.y = Math.max(-5,Math.min(5,s.y+s.vy*dt));
  s.fast = (stick.held || keys.has("Space")) && s.boost>0;
  s.thrust += (Number(s.fast)-s.thrust)*(1-Math.exp(-5*dt));
  if (s.fast) s.boost = Math.max(0,s.boost-dt*0.38);
  else if (!(stick.held || keys.has("Space"))) s.boost = Math.min(1,s.boost+dt*0.19);
  s.z += dt*(13+s.next*0.4+(s.fast ? 10 : 0));
  s.flash = Math.max(0,s.flash-dt);
  const gate = gates[s.next];
  if (gate && s.z >= gate.z) {
    const distance = Math.hypot(s.x-gate.x,s.y-gate.y);
    s.message = "MISS";
    if (distance < 3.75) {
      s.hits++;
      s.message = "CLEAR";
      if (gate.token && distance < 2.25) {
        s.code++;
        s.message = "+ " + gate.token;
      }
    }
    s.next++;
    s.flash = 0.75;
  }
  s.done = s.z > gates[gates.length-1].z+12;
}

const DEPARTURE_SECONDS = 2.6;

export function startFlight(onArrival: () => void) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const host = document.querySelector<HTMLElement>("#game")!;
  const garage = host.querySelector("canvas")!;
  garage.style.display = "none";
  const header = document.querySelector("header span")!;
  const footer = document.querySelector("footer span")!;
  const previous = [header.textContent,footer.textContent];
  header.textContent = "02   ENTER THE MACHINE";
  footer.textContent = "WASD / ARROWS STEER   SPACE BOOST   R RETRY   ESC MENU";
  const score = document.querySelector("#score")!;
  const layer = document.createElement("div");
  layer.style.cssText = "position:relative;aspect-ratio:16/9;overflow:hidden";
  host.append(layer);
  function canvas() {
    const c = document.createElement("canvas");
    c.width = 960;
    c.height = 540;
    c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;outline:0";
    layer.append(c);
    return c;
  }
  const city = canvas().getContext("2d")!;
  const gpuCanvas = canvas();
  const hud = canvas().getContext("2d")!;
  let gpu:Awaited<ReturnType<typeof createGPU>> | undefined;
  let closed = false;
  createGPU(gpuCanvas).then(view => {
    if (closed) view.dispose();
    else gpu = view;
  }).catch(error => console.warn("Using canvas flight renderer",error));

  flightControls(true);
  let state = initialState();
  const keys = new Set<string>();
  function down(e:KeyboardEvent) {
    if (e.code === "KeyR" && !e.repeat) state = initialState();
    if (!/^(Arrow(Left|Right|Up|Down)|Key[WASD]|Space|Enter)$/.test(e.code)) return;
    e.preventDefault();
    if (!e.repeat) state.started = true;
    keys.add(e.code);
  }
  function up(e:KeyboardEvent) { keys.delete(e.code); }
  function pause() {
    keys.clear();
    state.started = false;
  }
  window.addEventListener("keydown",down);
  window.addEventListener("keyup",up);
  window.addEventListener("blur",pause);
  let last = performance.now();
  let frame = 0;
  function tick(now:number) {
    const dt = Math.min(0.05, (now-last)/1000);
    if (state.done) {
      // Freeze the camera and world coordinates while Tom travels on alone.
      state.departure += dt / (reduced ? 0.5 : DEPARTURE_SECONDS);
      if (state.departure >= 1) {
        onArrival();
        return;
      }
    } else {
      if (takeReset()) {
        clearTouch();
        state = initialState();
      }
      if (takeAction() || touch.x || touch.y || touch.held) state.started = true;
      advance(state, keys, dt, touch);
    }
    last = now;
    if (gpu) {
      try { gpu.render(state); }
      catch (error) {
        console.warn(error);
        gpuCanvas.remove();
        gpu.dispose();
        gpu = undefined;
      }
    }
    drawFlight(city,hud,state,!!gpu,now/1000);
    const count = "RINGS " + state.hits + " / " + gates.length;
    if (score.textContent !== count) score.textContent = count;
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  return () => {
    if (closed) return;
    closed = true;
    flightControls(false);
    cancelAnimationFrame(frame);
    gpu?.dispose();
    layer.remove();
    garage.style.display = "";
    [header.textContent,footer.textContent] = previous;
    window.removeEventListener("keydown",down);
    window.removeEventListener("keyup",up);
    window.removeEventListener("blur",pause);
  };
}
