import { setupTouch, flightControls } from "./touch";
import { Boot, type Chapter } from "./boot";
import { Rooftop } from "./rooftop";
import { Career } from "./career";
import Phaser from "phaser";
import { Garage } from "./garage";
import { LEVEL_HEIGHT } from "./layout";

const title = document.querySelector("#title") as HTMLElement;
const level = document.querySelector("main")!;
const resume = document.querySelector<HTMLDialogElement>('dialog[aria-labelledby="name"]')!;
// Keep the printable download in sync with the in-game résumé.
const resumeContent = document.querySelector("#resume-content")!.innerHTML;
const printable = `<!doctype html><html lang="en"><meta charset="utf-8">
<title>Tom Tobar | Résumé</title>
<style>body{max-width:46em;margin:3em auto;padding:0 2em;font:16px/1.6 system-ui;color:#172138}
h2{font-size:1.15em;margin-top:1.8em}a{margin-right:1em;color:#12567b}</style>
<body>${resumeContent}</body></html>`;
document.querySelector<HTMLAnchorElement>("#download")!.href =
  URL.createObjectURL(new Blob([printable], { type: "text/html" }));
const startButton = document.querySelector<HTMLButtonElement>("#start")!;
const resumeButton = document.querySelector<HTMLButtonElement>("#resume")!;
const levelButton = document.querySelector<HTMLButtonElement>("#select-level")!;
const levels = document.querySelector<HTMLDialogElement>("#levels")!;
const menu = [startButton, resumeButton, levelButton];
const chapters = Array.from(levels.querySelectorAll<HTMLButtonElement>("[data-chapter]"));
let selectedButton = startButton;
let game: Phaser.Game | undefined;

function startGame(chapter: Chapter) {
  flightControls(false);
  title.hidden = true;
  level.hidden = false;
  game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game",
    width: 960,
    height: LEVEL_HEIGHT,
    pixelArt: true,
    physics: { default: "arcade", arcade: { gravity: { x: 0, y: 1500 } } },
    scene: [new Boot(chapter), Garage, Career, Rooftop],
  });
}

function returnToTitle() {
  flightControls(false);
  game?.destroy(true);
  game = undefined;
  level.hidden = true;
  title.hidden = false;
  selectedButton.focus();
}

function selectButton(button: HTMLButtonElement) {
  selectedButton.classList.remove("selected");
  selectedButton = button;
  selectedButton.classList.add("selected");
}

function handleMenuKey(event: KeyboardEvent) {
  if (event.repeat) return;
  const direction = { ArrowUp: -1, ArrowDown: 1, w: -1, s: 1 }[event.key];
  if (levels.open) {
    if (direction) {
      event.preventDefault();
      const index = chapters.findIndex(button => button === document.activeElement);
      chapters[(index + direction + chapters.length) % chapters.length].focus();
    }
    return;
  }
  if (document.querySelector("dialog[open]")) return;
  if (title.hidden) {
    if (event.key === "Escape") returnToTitle();
    return;
  }

  if (direction) {
    event.preventDefault();
    const index = menu.indexOf(selectedButton);
    menu[(index + direction + menu.length) % menu.length].focus();
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    selectedButton.click();
  }
}

setupTouch(returnToTitle);
selectButton(startButton);
for (const button of menu) {
  button.onpointerenter = () => selectButton(button);
  button.onfocus = () => selectButton(button);
}
startButton.onclick = () => startGame("Garage");
levelButton.onclick = () => levels.showModal();
for (const button of chapters) {
  button.onclick = () => {
    levels.close();
    startGame(button.dataset.chapter as Chapter);
  };
}
resumeButton.onclick = () => resume.showModal();
window.addEventListener("keydown", handleMenuKey);
