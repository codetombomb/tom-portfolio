const controller = document.querySelector<HTMLElement>("#controller")!;
const pad = document.querySelector<HTMLElement>("#pad")!;
const action = document.querySelector<HTMLButtonElement>("#action")!;
const jump = document.querySelector<HTMLButtonElement>("#jump")!;
const compact = matchMedia("(any-pointer: coarse), (max-width: 960px) and (max-height: 500px), (max-width: 600px)");
export const touchMode = () => compact.matches;

export const touch = { x: 0, y: 0, held: false };
let padPointer: number | undefined;
let jumpPointer: number | undefined;
let pressed = false;
let interacted = false;
let reset = false;

export function takeJump() {
  const value = pressed;
  pressed = false;
  return value;
}

export function takeAction() {
  const value = interacted;
  interacted = false;
  return value;
}

export function takeReset() {
  const value = reset;
  reset = false;
  return value;
}

function steer(x: number, y: number) {
  touch.x = x;
  touch.y = y;
  pad.style.setProperty("--x", String(x));
  pad.style.setProperty("--y", String(-y));
}

function move(event: PointerEvent) {
  if (event.pointerId !== padPointer) return;
  const box = pad.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width * 2 - 1;
  const y = 1 - (event.clientY - box.top) / box.height * 2;
  const radius = Math.max(0.78, Math.hypot(x, y));
  steer(Math.abs(x) < .14 ? 0 : x / radius, Math.abs(y) < .14 ? 0 : y / radius);
}

function release(event: PointerEvent) {
  if (event.pointerId === padPointer) {
    padPointer = undefined;
    steer(0, 0);
  }
  if (event.pointerId === jumpPointer) {
    jumpPointer = undefined;
    touch.held = false;
  }
}

export function clearTouch() {
  padPointer = undefined;
  jumpPointer = undefined;
  steer(0, 0);
  touch.held = false;
  pressed = false;
  interacted = false;
  reset = false;
}

export function flightControls(active: boolean) {
  clearTouch();
  controller.classList.toggle("flight", active);
  jump.setAttribute("aria-label", active ? "Boost" : "Jump");
  action.setAttribute("aria-label", active ? "Launch" : "Interact");
}

export function setupTouch(menu: () => void) {
  document.querySelector<HTMLButtonElement>("#menu")!.onclick = menu;
  document.querySelector<HTMLButtonElement>("#reset")!.onclick = () => { reset = true; };
  action.onclick = () => { interacted = true; };
  pad.onpointerdown = event => {
    if (padPointer !== undefined) return;
    padPointer = event.pointerId;
    pad.setPointerCapture(event.pointerId);
    move(event);
  };
  pad.onpointermove = move;
  jump.onpointerdown = event => {
    if (jumpPointer !== undefined) return;
    jumpPointer = event.pointerId;
    jump.setPointerCapture(event.pointerId);
    touch.held = true;
    pressed = true;
  };
  for (const button of [pad, jump]) {
    button.onpointerup = release;
    button.onpointercancel = release;
    button.onlostpointercapture = release;
  }
  controller.oncontextmenu = event => event.preventDefault();
  window.addEventListener("blur", clearTouch);
  window.addEventListener("resize", clearTouch);
  document.addEventListener("visibilitychange", clearTouch);
  document.addEventListener("focusin", event => {
    if (event.target instanceof Element && event.target.closest("dialog")) clearTouch();
  });
}

export function actionHint(key = "E") {
  return touchMode() ? "[B] " : "[" + key + "] ";
}
