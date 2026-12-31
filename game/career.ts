import { animateOffice, createCareerRoute } from "./careerRoute";
import Phaser from "phaser";
import { openMemory } from "./dialogue";
import { TOM_HEIGHT, bindControls, createJumpState, createPlayer, handleJump, movePlayer } from "./player";
import { careerStories } from "./story";
import { FLOOR_Y, LEVEL_HEIGHT } from "./layout";

const WIDTH = 2020;
const OFFICE_START = WIDTH / 2;
const READ_RANGE = 122;

const IDLE_SCALE = TOM_HEIGHT / 1512;
const RUN_SCALE = TOM_HEIGHT / 678;

function registerBusinessTom(scene: Phaser.Scene) {
  const sheet = scene.textures.get("business-poses");
  if (sheet.has("stride")) return;
  // Center each pose at the hips and end each frame at the boot soles.
  sheet.add("stride", 0, 40, 0, 700, 688);
  sheet.add("pass", 0, 720, 7, 700, 688);
  sheet.add("reach", 0, 1455, 6, 700, 688);
  scene.anims.create({
    key: "business-run",
    frames: ["stride", "pass", "reach", "pass"].map(frame => ({ key: "business-poses", frame })),
    frameRate: 10, repeat: -1,
  });
}

export class Career extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private suit!: Phaser.GameObjects.Sprite;
  private keys!: ReturnType<typeof bindControls>;
  private jump = createJumpState();
  private updateMemories!: () => void;

  constructor() {
    super("Career");
  }

  create() {
    this.physics.world.setBounds(0, 0, WIDTH, LEVEL_HEIGHT);
    const backdrop = this.add.image(0, 0, "career").setOrigin(0).setDisplaySize(1620, 540);
    const camera = this.cameras.main;
    backdrop.setScrollFactor((backdrop.displayWidth - camera.width) / (WIDTH - camera.width), 1);
    animateOffice(this, backdrop);
    camera.setBounds(0, 0, WIDTH, LEVEL_HEIGHT);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) camera.fadeIn(650, 255, 235, 210);

    registerBusinessTom(this);
    // Keep the garage physics independent of the new sprite's changing frame widths.
    this.player = createPlayer(this).setVisible(false);
    if (!reduced) this.player.setY(140);
    this.suit = this.add.sprite(96, FLOOR_Y, "business").setOrigin(0.5, 1).setScale(IDLE_SCALE);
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
    this.suit.setDepth(2);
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
      const title = x < OFFICE_START ? "03   FLATIRON SCHOOL · TEACHING" : "03   FINALSITE · SUPPORT";
      if (header.textContent !== title) header.textContent = title;
      const pressed = Phaser.Input.Keyboard.JustDown(read);
      updateRoute(pressed);
      for (const { story, label } of stops) {
        const near = Math.abs(x - story.x) <= READ_RANGE && this.player.body!.bottom >= FLOOR_Y - 2;
        const caption = near ? "[E] " + story.title : story.title;
        if (label.text !== caption) {
          label.setText(caption).setColor(near ? "#bcff66" : "#ffdbac");
        }
        if (near && pressed) openMemory(this, story);
      }
    };
  }

  update(time: number) {
    if (Phaser.Input.Keyboard.JustDown(this.keys.R)) {
      this.scene.restart();
      return;
    }
    movePlayer(this.player, this.keys);
    handleJump(this.player, this.keys, this.jump, time);
    const body = this.player.body!;
    this.suit.setPosition(body.center.x, body.bottom).setFlipX(this.player.flipX);
    if (!body.blocked.down || body.velocity.y < 0) {
      this.suit.stop().setTexture("business-poses", "pass").setScale(RUN_SCALE);
    } else if (Math.abs(body.velocity.x) > 1) {
      this.suit.setScale(RUN_SCALE).play("business-run", true);
    } else {
      this.suit.stop().setTexture("business").setScale(IDLE_SCALE);
    }
    this.updateMemories();
  }
}
