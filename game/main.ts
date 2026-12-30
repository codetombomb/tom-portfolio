import { Career } from "./career";
import Phaser from "phaser";
import { Garage } from "./garage";
import { LEVEL_HEIGHT } from "./layout";

const title = document.querySelector("#title") as HTMLElement;
const level = document.querySelector("main")!;
const resume = document.querySelector<HTMLDialogElement>('dialog[aria-labelledby="name"]')!;
const memory = document.querySelector<HTMLDialogElement>("#memory")!;
const startButton = document.querySelector<HTMLButtonElement>("#start")!;
const resumeButton = document.querySelector<HTMLButtonElement>("#resume")!;
let selectedButton = startButton;
let game: Phaser.Game | undefined;

function startGame() {
  title.hidden = true;
  level.hidden = false;
  game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game",
    width: 960,
    height: LEVEL_HEIGHT,
    pixelArt: true,
    physics: { default: "arcade", arcade: { gravity: { x: 0, y: 1500 } } },
    scene: [Garage, Career],
  });
}

function returnToTitle() {
  game?.destroy(true);
  game = undefined;
  level.hidden = true;
  title.hidden = false;
  startButton.focus();
}

function selectButton(button: HTMLButtonElement) {
  selectedButton.classList.remove("selected");
  selectedButton = button;
  selectedButton.classList.add("selected");
}

function handleMenuKey(event: KeyboardEvent) {
  if (resume.open || memory.open || event.repeat) return;
  if (title.hidden) {
    if (event.key === "Escape") returnToTitle();
    return;
  }

  if (["ArrowUp", "ArrowDown", "w", "s"].includes(event.key)) {
    event.preventDefault();
    if (selectedButton === startButton) {
      resumeButton.focus();
    } else {
      startButton.focus();
    }
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    selectedButton.click();
  }
}

selectButton(startButton);
for (const button of [startButton, resumeButton]) {
  button.onpointerenter = () => selectButton(button);
  button.onfocus = () => selectButton(button);
}
startButton.onclick = startGame;
resumeButton.onclick = () => resume.showModal();
window.addEventListener("keydown", handleMenuKey);
