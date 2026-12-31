import { actionHint, touchMode, takeAction } from "./touch";
import { TOM_HEIGHT } from "./player";
import type Phaser from "phaser";
import { bonusMemory, garageStories, type Memory } from "./story";
import { FLOOR_Y } from "./layout";

const READ_DISTANCE = 115;
const LAPTOP_APPROACH_DISTANCE = 170;
const LETTER_MS = 22;
const dialog = document.querySelector<HTMLDialogElement>("#memory")!;
const narration = document.querySelector("#narration")!;
const advance = document.querySelector<HTMLButtonElement>("#advance")!;
const dismiss = document.querySelector<HTMLButtonElement>("#dismiss")!;
const bonus = document.querySelector<HTMLButtonElement>("#bonus")!;

export function openMemory(scene: Phaser.Scene, memory: Memory, onFinish?: () => void) {
  const shortcut = touchMode() ? "" : "E · ";
  dismiss.textContent = touchMode() ? "Close" : "Esc · Close";
  let completed = false;
  dialog.classList.toggle("career", scene.scene.key === "Career");
  scene.scene.pause();
  let page = 0;
  let timer: number | undefined;
  document.querySelector("#memory-title")!.textContent = memory.title;
  document.querySelector("#setting")!.textContent = memory.setting;

  function finishTyping() {
    window.clearInterval(timer);
    timer = undefined;
    narration.textContent = memory.pages[page];
    advance.textContent = shortcut + "Continue ▶";
    if (page === memory.pages.length - 1) {
      advance.textContent = shortcut + (onFinish ? "Enter cyberspace" : "Done");
    }
  }

  function showPage() {
    document.querySelector("#page-count")!.textContent = (page + 1) + " / " + memory.pages.length;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishTyping();
      return;
    }
    const text = memory.pages[page];
    narration.textContent = "";
    narration.setAttribute("aria-label", text);
    advance.textContent = shortcut + "Show all";
    let letters = 0;
    timer = window.setInterval(() => {
      letters++;
      narration.textContent = text.slice(0, letters);
      if (letters >= text.length) finishTyping();
    }, LETTER_MS);
  }

  advance.onclick = () => {
    if (timer !== undefined) finishTyping();
    else if (page === memory.pages.length - 1) {
      completed = true;
      dialog.close();
    }
    else {
      page++;
      showPage();
    }
  };
  dismiss.onclick = () => dialog.close();
  dialog.onkeydown = event => {
    event.stopPropagation();
    if (event.key.toLowerCase() === "e" && !event.repeat) advance.click();
  };
  dialog.onclose = () => {
    window.clearInterval(timer);
    // A movement key may have been released while the scene was paused.
    scene.input.keyboard?.resetKeys();
    scene.scene.resume();
    if (completed) onFinish?.();
  };
  showPage();
  dialog.showModal();
}

export function createStoryInteractions(scene: Phaser.Scene, enterLaptop: () => void) {
  let nearby: typeof garageStories[number] | undefined;

  function readStory(story: typeof garageStories[number]) {
    const canEnter = story.object === "Laptop" && story === nearby;
    openMemory(scene, story, canEnter ? enterLaptop : undefined);
  }

  const laptop = garageStories.find(story => story.object === "Laptop")!;
  let nearLaptop = false;
  const enterPrompt = scene.add.text(laptop.x + 50, FLOOR_Y - 238, actionHint("Enter") + "Enter cyberspace", {
    fontFamily: "monospace", fontSize: "16px", fontStyle: "bold",
    backgroundColor: "#190e25", color: "#bcff66", padding: { x: 9, y: 5 },
  }).setOrigin(0.5).setDepth(10).setVisible(false);
  enterPrompt.setInteractive({ useHandCursor: true });
  function enterIfNearby() {
    if (nearLaptop && !dialog.open) enterLaptop();
  }
  enterPrompt.on("pointerdown", enterIfNearby);

  const stops = garageStories.map(story => {
    const marker = scene.add.text(story.x, FLOOR_Y - 26, story.object, {
      fontFamily: "monospace", fontSize: "16px", fontStyle: "bold",
      backgroundColor: "#190e25", color: "#ffbd84", padding: { x: 9, y: 5 },
    }).setOrigin(0.5).setDepth(10);
    marker.setInteractive({ useHandCursor: true });
    marker.on("pointerdown", () => readStory(story));
    return { story, marker };
  });


  bonus.hidden = true;
  bonus.onclick = () => openMemory(scene, bonusMemory);

  function handleKey(event: KeyboardEvent) {
    if (event.repeat || dialog.open) return;
    const key = event.key.toLowerCase();
    if (key === "enter") enterIfNearby();
    if (key === "e" && nearby) readStory(nearby);
    if (key === "b" && !bonus.hidden) openMemory(scene, bonusMemory);
  }

  window.addEventListener("keydown", handleKey);
  function removeControls() {
    window.removeEventListener("keydown", handleKey);
    bonus.hidden = true;
    bonus.onclick = null;
  }
  scene.events.once("shutdown", removeControls);
  scene.events.once("destroy", removeControls);

  function disable() {
    removeControls();
    enterPrompt.disableInteractive().setVisible(false);
    for (const { marker } of stops) marker.disableInteractive().setVisible(false);
  }

  function update(player: Phaser.Physics.Arcade.Sprite, allGears: boolean) {
    const grounded = player.body!.blocked.down;
    if (allGears && grounded) bonus.hidden = false;

    nearby = undefined;
    for (const { story, marker } of stops) {
      const pastLaptop = story.object === "Laptop" && player.x >= story.x;
      const inRange = pastLaptop || Math.abs(player.x - story.x) <= READ_DISTANCE;
      const canRead = grounded && inRange;
      if (canRead) nearby = story;
      const label = canRead ? actionHint() + story.object : story.object;
      if (marker.text === label) continue;
      marker.setText(label);
      marker.setY(canRead ? FLOOR_Y - TOM_HEIGHT - 32 : FLOOR_Y - 26);
      marker.setColor(canRead ? "#bcff66" : "#ffbd84");
    }
    // The exit stays available through jumps and all the way to the right wall.
    nearLaptop = player.x >= laptop.x - LAPTOP_APPROACH_DISTANCE;
    enterPrompt.setVisible(nearLaptop);
    if (takeAction()) {
      if (nearLaptop) enterIfNearby();
      else if (nearby) readStory(nearby);
    }
  }
  return { update, disable };
}
