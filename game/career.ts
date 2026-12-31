import { actionHint, clearTouch, takeReset, takeAction } from "./touch";
import { addElevator } from "./elevator";
import { animateBusinessTom, createBusinessTom, standStill } from "./businessTom";
import { animateOffice, createCareerRoute } from "./careerRoute";
import Phaser from "phaser";
import { openMemory } from "./dialogue";
import { bindControls, createJumpState, createPlayer, handleJump, movePlayer } from "./player";
import { careerStories } from "./story";
import { FLOOR_Y, LEVEL_HEIGHT } from "./layout";

const WIDTH = 2020;
const OFFICE_START = WIDTH / 2;
const READ_RANGE = 122;

export class Career extends Phaser.Scene {
  private leaving = false;
  private player!: Phaser.Physics.Arcade.Sprite;
  private suit!: Phaser.GameObjects.Sprite;
  private keys!: ReturnType<typeof bindControls>;
  private jump = createJumpState();
  private updateMemories!: () => void;

  constructor() {
    super("Career");
  }

  create() {
    clearTouch();
    this.physics.world.setBounds(0, 0, WIDTH, LEVEL_HEIGHT);
    const backdrop = this.add.image(0, 0, "career").setOrigin(0).setDisplaySize(1620, 540);
    const camera = this.cameras.main;
    backdrop.setScrollFactor((backdrop.displayWidth - camera.width) / (WIDTH - camera.width), 1);
    animateOffice(this, backdrop);
    camera.setBounds(0, 0, WIDTH, LEVEL_HEIGHT);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) camera.fadeIn(650, 255, 235, 210);

    this.leaving = false;
    // Keep the garage physics independent of the new sprite's changing frame widths.
    this.player = createPlayer(this).setVisible(false);
    if (!reduced) this.player.setY(140);
    this.suit = createBusinessTom(this);
    const floor = this.add.rectangle(WIDTH / 2, FLOOR_Y + 10, WIDTH, 20).setVisible(false);
    this.physics.add.existing(floor, true);
    this.physics.add.collider(this.player, floor);
    this.keys = bindControls(this.input.keyboard!);
    this.jump = createJumpState();
    this.updateMemories = this.createMemories();
    camera.startFollow(this.player, true, 0.12, 1, -150, 0);
  }

  private createMemories() {
    const header = document.querySelector("header span")!;
    const previous = header.textContent;
    this.events.once("shutdown", () => { header.textContent = previous; });
    this.events.once("destroy", () => { header.textContent = previous; });
    const updateRoute = createCareerRoute(this, this.player);
    const liftX = WIDTH - 66;
    const ride = addElevator(this, liftX);
    const enter = this.input.keyboard!.addKey("ENTER");
    const prompt = this.add.text(liftX - 28, FLOOR_Y - 240, "Rooftop ↑", {
      fontFamily: "monospace", fontStyle: "bold", fontSize: "16px",
      color: "#bcff66", backgroundColor: "#150e28", padding: { x: 8, y: 6 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    const nearLift = () => this.player.x >= liftX - 85 && this.player.body!.blocked.down;
    const board = () => {
      if (!nearLift() || this.leaving) return;
      this.leaving = true;
      this.input.enabled = false;
      this.physics.pause();
      standStill(this.suit);
      prompt.destroy();
      this.tweens.add({ targets: this.suit, x: liftX, duration: 180, onComplete: ride });
    };
    prompt.on("pointerdown", board);
    const read = this.input.keyboard!.addKey("E");
    const stops = careerStories.map(story => {
      const label = this.add.text(story.x, FLOOR_Y + 26, story.title, {
        fontFamily: "monospace", fontSize: "16px", fontStyle: "bold",
        backgroundColor: "#180f29", color: "#ffdbac", padding: { x: 10, y: 7 },
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      label.on("pointerdown", () => openMemory(this, story));
      return { story, label };
    });
    return () => {
      const x = this.player.x;
      prompt.setText(nearLift() ? actionHint("Enter") + "Rooftop" : "Rooftop ↑");
      const interact = takeAction();
      if ((Phaser.Input.Keyboard.JustDown(enter) || interact) && nearLift()) return board();
      const title = x < OFFICE_START ? "03   FLATIRON SCHOOL · TEACHING" : "03   FINALSITE · SUPPORT";
      if (header.textContent !== title) header.textContent = title;
      const pressed = Phaser.Input.Keyboard.JustDown(read) || interact;
      updateRoute(pressed);
      for (const { story, label } of stops) {
        const near = Math.abs(x - story.x) <= READ_RANGE && this.player.body!.bottom >= FLOOR_Y - 2;
        const caption = near ? actionHint() + story.title : story.title;
        if (label.text !== caption) {
          label.setText(caption).setColor(near ? "#bcff66" : "#ffdbac");
        }
        if (near && pressed) openMemory(this, story);
      }
    };
  }

  update(time: number) {
    if (this.leaving) return;
    if (takeReset() || Phaser.Input.Keyboard.JustDown(this.keys.R)) {
      this.scene.restart();
      return;
    }
    movePlayer(this.player, this.keys);
    handleJump(this.player, this.keys, this.jump, time);
    animateBusinessTom(this.player, this.suit);
    this.updateMemories();
  }
}
