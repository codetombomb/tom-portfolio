import type Phaser from "phaser";
import { bonusMemory, garageStories, type Memory } from "./story";
import { FLOOR_Y } from "./layout";

const READ_DISTANCE = 115;
const LETTER_MS = 22;
const dialog = document.querySelector<HTMLDialogElement>("#memory")!;
const narration = document.querySelector("#narration")!;
const advance = document.querySelector<HTMLButtonElement>("#advance")!;
const dismiss = document.querySelector<HTMLButtonElement>("#dismiss")!;
const bonus = document.querySelector<HTMLButtonElement>("#bonus")!;

function openMemory(scene: Phaser.Scene, memory: Memory) {
  scene.scene.pause();
  let page = 0;
  let timer: number | undefined;
  document.querySelector("#memory-title")!.textContent = memory.title;
  document.querySelector("#setting")!.textContent = memory.setting;

  function finishTyping() {
    window.clearInterval(timer);
    timer = undefined;
    narration.textContent = memory.pages[page];
    advance.textContent = page === memory.pages.length - 1 ? "E · Done" : "E · Continue ▶";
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
    advance.textContent = "E · Show all";
    let letters = 0;
    timer = window.setInterval(() => {
      letters++;
      narration.textContent = text.slice(0, letters);
      if (letters >= text.length) finishTyping();
    }, LETTER_MS);
  }

  advance.onclick = () => {
    if (timer !== undefined) finishTyping();
    else if (page === memory.pages.length - 1) dialog.close();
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
  };
  showPage();
  dialog.showModal();
}

export function createStoryInteractions(scene: Phaser.Scene) {
  const stops = garageStories.map(story => {
    const marker = scene.add.text(story.x, FLOOR_Y - 26, story.object, {
      fontFamily: "monospace", fontSize: "16px", fontStyle: "bold",
      backgroundColor: "#190e25", color: "#ffbd84", padding: { x: 9, y: 5 },
    }).setOrigin(0.5).setDepth(10);
    marker.setInteractive({ useHandCursor: true });
    marker.on("pointerdown", () => openMemory(scene, story));
    return { story, marker };
  });

  let nearby: Memory | undefined;
  bonus.hidden = true;
  bonus.onclick = () => openMemory(scene, bonusMemory);

  function handleKey(event: KeyboardEvent) {
    if (event.repeat || dialog.open) return;
    const key = event.key.toLowerCase();
    if (key === "e" && nearby) openMemory(scene, nearby);
    if (key === "b" && !bonus.hidden) openMemory(scene, bonusMemory);
  }

  window.addEventListener("keydown", handleKey);
  scene.events.once("shutdown", () => {
    window.removeEventListener("keydown", handleKey);
    bonus.hidden = true;
    bonus.onclick = null;
  });

  function update(player: Phaser.Physics.Arcade.Sprite, allGears: boolean) {
    const grounded = player.body!.blocked.down;
    if (allGears && grounded) bonus.hidden = false;

    nearby = undefined;
    for (const { story, marker } of stops) {
      const inRange = Math.abs(player.x - story.x) <= READ_DISTANCE;
      const canRead = grounded && inRange;
      if (canRead) nearby = story;
      const label = canRead ? "[E] " + story.object : story.object;
      if (marker.text === label) continue;
      marker.setText(label);
      marker.setY(canRead ? FLOOR_Y - 140 : FLOOR_Y - 26);
      marker.setColor(canRead ? "#bcff66" : "#ffbd84");
    }
  }
  return { update };
}
