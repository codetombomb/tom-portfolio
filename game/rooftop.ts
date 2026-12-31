import { actionHint, clearTouch, takeReset, takeAction } from "./touch";
import Phaser from "phaser";
import { createBusinessTom, animateBusinessTom } from "./businessTom";
import { addElevator } from "./elevator";
import { FLOOR_Y, LEVEL_HEIGHT } from "./layout";
import { bindControls, createJumpState, createPlayer, handleJump, movePlayer } from "./player";

const WIDTH = 1800;
const stations = [
  { name: "Projects", icon: "</>", panel: "projects", color: 0x7fffe5 },
  { name: "Skills", icon: "{ }", panel: "skills", color: 0xffce70 },
  { name: "Experience", icon: ">>", panel: "experience", color: 0xff94d4 },
  { name: "Résumé", icon: "≡", panel: "resume", color: 0xc4a4ff },
  { name: "Contact", icon: "@", panel: "contact", color: 0x84e8ff },
];

function terminal(scene: Phaser.Scene, index: number, reduced: boolean) {
  const station = stations[index];
  const x = 320 + index * 330;
  const art = scene.add.graphics();
  art.fillStyle(0x100d27).fillRect(x - 58, FLOOR_Y - 10, 116, 14);
  art.fillStyle(station.color).fillRect(x - 46, FLOOR_Y - 10, 92, 3);
  art.fillStyle(station.color, 0.14).fillTriangle(x - 44, 451, x + 44, 451, x, 475);
  const screen = scene.add.container(x, 423);
  const panel = scene.add.rectangle(0, 0, 96, 58, 0x0b1029, 0.92)
    .setStrokeStyle(2, station.color).setInteractive({ useHandCursor: true });
  const ink = Phaser.Display.Color.IntegerToColor(station.color).rgba;
  const icon = scene.add.text(0, 0, station.icon, {
    fontFamily: "monospace", fontSize: "30px", fontStyle: "bold", color: ink,
  }).setOrigin(0.5);
  const caption = scene.add.text(x, FLOOR_Y + 29, station.name, {
    fontFamily: "monospace", fontSize: "17px", fontStyle: "bold", color: "#fff4db", backgroundColor: "#0b1029", padding: { x: 10, y: 5 },
  }).setOrigin(0.5);
  screen.add([panel, icon]);
  if (!reduced) scene.tweens.add({
    targets: screen, y: 413, duration: 1150 + index * 120, yoyo: true, repeat: -1, ease: "Sine.inOut",
  });
  const open = () => {
    const selector = station.panel === "resume" ? 'dialog[aria-labelledby="name"]' : "#" + station.panel;
    const dialog = document.querySelector<HTMLDialogElement>(selector)!;
    if (document.querySelector("dialog[open]")) return;
    scene.scene.pause();
    dialog.onclose = () => {
      dialog.onclose = null;
      scene.input.keyboard?.resetKeys();
      scene.scene.resume();
    };
    dialog.showModal();
  };
  panel.on("pointerdown", open);
  caption.setInteractive({ useHandCursor: true }).on("pointerdown", open);
  return (playerX: number, pressed: boolean) => {
    const near = Math.abs(playerX - x) <= 145;
    const label = near ? actionHint() + station.name : station.name;
    if (caption.text !== label) {
      panel.setStrokeStyle(near ? 4 : 2, near ? 0xbcff66 : station.color);
      caption.setText(label).setColor(near ? "#bcff66" : "#fff4db");
    }
    if (near && pressed) open();
  };
}

export class Rooftop extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private suit!: Phaser.GameObjects.Sprite;
  private keys!: ReturnType<typeof bindControls>;
  private jump = createJumpState();
  private read!: Phaser.Input.Keyboard.Key;
  private terminals!: ReturnType<typeof terminal>[];

  constructor() { super("Rooftop"); }

  create() {
    clearTouch();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const header = document.querySelector("header span")!;
    const score = document.querySelector("#score")!;
    const previous = header.textContent;
    header.textContent = "04   WHAT’S NEXT?";
    score.textContent = "FLOOR 42";
    const restore = () => { header.textContent = previous; };
    this.events.once("shutdown", restore);
    this.events.once("destroy", restore);

    this.physics.world.setBounds(0, 0, WIDTH, LEVEL_HEIGHT);
    const camera = this.cameras.main;
    camera.setBounds(0, 0, WIDTH, LEVEL_HEIGHT);
    // The cyan roof edge starts at row 615 of the Texas panorama.
    const sky = this.add.image(0, 0, "rooftop").setOrigin(0).setScale(FLOOR_Y / 615);
    sky.setScrollFactor((sky.displayWidth - camera.width) / (WIDTH - camera.width), 1);
    if (!reduced) {
      for (const [x, y] of [[184, 78], [1178, 90], [1842, 16]]) {
        const beacon = this.add.circle(x * sky.scaleX, y * sky.scaleY, 4, 0xffefce);
        beacon.setScrollFactor(sky.scrollFactorX, 1);
        this.tweens.add({ targets: beacon, alpha: 0, duration: 900, yoyo: true, repeat: -1 });
      }
    }
    addElevator(this, 96, true);
    this.terminals = stations.map((_, index) => terminal(this, index, reduced));
    this.player = createPlayer(this).setVisible(false);
    this.suit = createBusinessTom(this);
    const floor = this.add.rectangle(WIDTH / 2, FLOOR_Y + 10, WIDTH, 20).setVisible(false);
    this.physics.add.existing(floor, true);
    this.physics.add.collider(this.player, floor);
    this.keys = bindControls(this.input.keyboard!);
    this.read = this.input.keyboard!.addKey("E");
    this.jump = createJumpState();
    camera.startFollow(this.player, true, 0.12, 1, -125, 0);
    if (!reduced) camera.fadeIn(360, 12, 7, 32);
  }

  update(time: number) {
    if (takeReset() || Phaser.Input.Keyboard.JustDown(this.keys.R)) {
      this.scene.restart();
      return;
    }
    movePlayer(this.player, this.keys);
    handleJump(this.player, this.keys, this.jump, time);
    animateBusinessTom(this.player, this.suit);
    const pressed = Phaser.Input.Keyboard.JustDown(this.read) || takeAction();
    for (const update of this.terminals) update(this.player.x, pressed);
  }
}
