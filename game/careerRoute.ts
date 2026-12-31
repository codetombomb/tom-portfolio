import { actionHint } from "./touch";
import Phaser from "phaser";
import { canLand } from "./level";
import { careerBonus, officeProjects } from "./story";
import { openMemory } from "./dialogue";

const WIDTH = 164;
const platforms = [
  { x: 305, y: 364 }, { x: 522, y: 253 }, { x: 739, y: 364 },
  { x: 1180, y: 364 }, { x: 1397, y: 253 }, { x: 1614, y: 364 },
];

function drawPlatform(scene: Phaser.Scene, x: number, y: number, office: boolean) {
  const left = x - WIDTH / 2;
  const art = scene.add.graphics();
  const accent = office ? 0x76ffec : 0xffde82;
  art.fillStyle(0x170f28).fillRect(left - 2, y - 2, WIDTH + 4, 33);
  art.fillStyle(accent).fillRect(left, y, WIDTH, 4);
  if (office) {
    art.fillStyle(0x11304b).fillRect(left + 3, y + 5, WIDTH - 6, 21);
    art.fillStyle(0x170f28).fillRect(x - 8, y + 30, 16, 6).fillRect(x - 24, y + 36, 48, 3);
    art.fillStyle(accent).fillRect(left + WIDTH - 12, y + 27, 5, 2);
  } else {
    art.fillStyle(0x954837).fillRect(left, y + 4, WIDTH, 5).fillRect(left, y + 24, WIDTH, 5);
    art.fillStyle(0xffedc2).fillRect(left + 9, y + 10, WIDTH - 18, 13);
    art.fillStyle(0xc1825d).fillRect(left + 20, y + 15, WIDTH - 30, 2);
    art.fillStyle(0xc33550).fillRect(left + 30, y + 13, 10, 22);
  }
}

function drawPickup(scene: Phaser.Scene, x: number, y: number, office: boolean) {
  const icon = scene.add.graphics({ x, y: y - 48 });
  icon.fillStyle(office ? 0x44ffe0 : 0xffdc5a, 0.22).fillCircle(0, 0, 26);
  const pixels = office ? [
    "     ###     ","    #+++#    ","    #+++#    ","#####++×#### ",
    "#++++++++++# ","#++×+++++++# ","#++×++++#### ","#+++++++#    ",
    "#+++++++#    ","#+++++++#### ","#++++++++++# ","############ ",
  ] : [
    " ########## ","#+++++++++# ","#++######+# ","#++#××××#+# ",
    "#++######+# ","#+++++++++# ","#+++++++++# ","#+++++++++# ",
    "########### ","#××××××××#  ","########### ",
  ];
  const colors: Record<string, number> = {
    "#": 0x210e38, "+": office ? 0x44ffe0 : 0xffb62e, "×": 0xfffbe1,
  };
  pixels.forEach((row, iy) => {
    [...row].forEach((pixel, ix) => {
      if (pixel !== " ") icon.fillStyle(colors[pixel]).fillRect(ix * 3 - 18, iy * 3 - 17, 3, 3);
    });
  });
  return icon;
}

export function createCareerRoute(scene: Phaser.Scene, player: Phaser.Physics.Arcade.Sprite) {
  const shelves = scene.physics.add.staticGroup();
  const score = document.querySelector("#score")!;
  const bonus = document.querySelector<HTMLButtonElement>("#bonus")!;
  const original = bonus.textContent;
  const bonusKey = scene.input.keyboard!.addKey("B");
  let books = 0;
  let pieces = 0;
  const groupSize = platforms.length / 2;
  function updateScore() {
    score.textContent = `BOOKS ${books}/${groupSize}   ·   PUZZLE ${pieces}/${groupSize}`;
    bonus.hidden = books + pieces < platforms.length;
  }
  bonus.textContent = "B · Under the hood";
  bonus.onclick = () => openMemory(scene, careerBonus);
  function cleanup() {
    bonus.hidden = true;
    bonus.onclick = null;
    bonus.textContent = original;
    scene.events.off("destroy", cleanup);
  }
  scene.events.once("shutdown", cleanup);
  scene.events.once("destroy", cleanup);
  updateScore();

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stops = platforms.map(({ x, y }, index) => {
    const project = officeProjects[index - groupSize];
    const office = !!project;
    drawPlatform(scene, x, y, office);
    const surface = scene.add.rectangle(x, y, WIDTH, 12).setOrigin(0.5, 0).setVisible(false);
    shelves.add(surface);
    const icon = drawPickup(scene, x, y, office);
    if (!reduced) scene.tweens.add({ targets: icon, y: y - 56, duration: 750, yoyo: true, repeat: -1 });
    const label = scene.add.text(x, y + 16, project?.title ?? "", {
      fontFamily: "monospace", fontSize: "14px", fontStyle: "bold", color: "#bafff6",
    }).setOrigin(0.5);
    if (office) {
      label.setInteractive({ useHandCursor: true });
      label.on("pointerdown", () => openMemory(scene, project));
    }
    return { x, y, project, icon, label, collected: false };
  });
  scene.physics.add.collider(player, shelves, undefined, (_, shelf) =>
    canLand(player, (shelf as Phaser.GameObjects.Rectangle).y));

  return function updateRoute(read: boolean) {
    const body = player.body!;
    const bonusPressed = Phaser.Input.Keyboard.JustDown(bonusKey);
    for (const stop of stops) {
      const dx = Math.abs(body.center.x - stop.x);
      const onTop = body.blocked.down && Math.abs(body.bottom - stop.y) < 2 && dx < WIDTH / 2 + body.halfWidth;
      if (!stop.collected && onTop && dx < 45) {
        stop.collected = true;
        if (stop.project) pieces++;
        else books++;
        updateScore();
        scene.tweens.killTweensOf(stop.icon);
        if (reduced) stop.icon.destroy();
        else scene.tweens.add({
          targets: stop.icon, y: stop.y - 155, alpha: 0, duration: 320,
          onComplete: () => stop.icon.destroy(),
        });
      }
      if (stop.project) {
        const caption = (onTop ? actionHint() : "") + stop.project.title;
        if (stop.label.text !== caption) stop.label.setText(caption);
        if (read && onTop) openMemory(scene, stop.project);
      }
    }
    if (!read && bonusPressed && !bonus.hidden) bonus.click();
  };
}

// Match the office lights to the panorama's parallax as the camera moves.
export function animateOffice(scene: Phaser.Scene, backdrop: Phaser.GameObjects.Image) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const lights = scene.add.graphics().setScrollFactor(backdrop.scrollFactorX, 1);
  // Coordinates in the 1620 x 540 backdrop, relative to the classroom's left edge.
  const windows = [[1118, 249], [1203, 228], [1244, 255], [1296, 205], [1372, 245], [1454, 237]];
  scene.time.addEvent({
    delay: 450, loop: true,
    callback: () => {
      lights.clear();
      windows.forEach(([x, y], i) => {
        if (Math.sin(scene.time.now / 1000 + i * 2) > 0.25) {
          lights.fillStyle(0xffcd84, 0.75).fillRect(x, y, 3, 4);
        }
      });
      const row = Math.floor(scene.time.now / 450) % 5;
      for (const x of [951, 1131, 1311]) {
        lights.fillStyle(0xbafffd, 0.65).fillRect(x, 296 + row * 4, 12 + row * 3, 2);
      }
    },
  });
}
