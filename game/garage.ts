import { createLaptop } from "./laptop";
import Phaser from "phaser";
import { createStoryInteractions } from "./dialogue";
import { bindControls, createJumpState, createPlayer, handleJump, movePlayer } from "./player";
import { registerIdleAnimation, registerRunAnimation, updatePlayerAnimation } from "./animation";
import { buildLevel, canLand } from "./level";
import { LEVEL_HEIGHT, LEVEL_WIDTH } from "./layout";

const CAMERA_SMOOTHING = 0.12;
const LOOK_AHEAD = 170;

export class Garage extends Phaser.Scene {
  private leaving = false;
  private laptop!: ReturnType<typeof createLaptop>;
  private stories!: ReturnType<typeof createStoryInteractions>;
  private player!: Phaser.Physics.Arcade.Sprite;
  private keys!: ReturnType<typeof bindControls>;
  private collected = 0;
  private jump = createJumpState();
  private totalGears = 0;

  preload() {
    this.load.image("career", "career.png");
    this.load.image("business", "business-tom.png");
    this.load.image("business-poses", "business-run.png");
    this.load.image("shop", "shop.png");
    this.load.image("garage", "garage.png");
    this.load.image("run", "run.png");
    this.load.spritesheet("jump", "jump.png", {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet("idle", "idle.png", {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet("hero", "tom.png", {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  create() {
    this.physics.world.setBounds(0, 0, LEVEL_WIDTH, LEVEL_HEIGHT);
    const { floors, gears } = buildLevel(this);
    registerIdleAnimation(this);
    registerRunAnimation(this);
    if (!this.anims.exists("land")) {
      this.anims.create({
        key: "land",
        frames: this.anims.generateFrameNumbers("jump", { start: 4, end: 5 }),
        frameRate: 16,
      });
    }
    this.leaving = false;
    this.laptop = createLaptop(this);
    this.player = createPlayer(this);
    this.jump = createJumpState();
    this.keys = bindControls(this.input.keyboard!);
    this.stories = createStoryInteractions(this, () => {
      this.leaving = true;
      this.stories.disable();
      this.laptop.pullIn(this.player);
    });

    this.physics.add.collider(this.player, floors, undefined, (_, floor) => {
      const platform = floor as Phaser.GameObjects.Rectangle;
      return canLand(this.player, platform.y);
    });

    this.collected = 0;
    this.totalGears = gears.getLength();
    this.updateScore();
    this.physics.add.overlap(this.player, gears, (_, gear) => {
      this.tweens.killTweensOf(gear);
      gear.destroy();
      this.collected++;
      this.updateScore();
    });

    const camera = this.cameras.main;
    camera.setBounds(0, 0, LEVEL_WIDTH, LEVEL_HEIGHT);
    camera.startFollow(this.player, true, CAMERA_SMOOTHING, 1, -LOOK_AHEAD, 0);
  }

  update(timeMs: number) {
    if (Phaser.Input.Keyboard.JustDown(this.keys.R)) {
      this.scene.restart();
      return;
    }
    if (this.leaving) return;
    this.laptop.updateGlow(this.player.x);
    this.stories.update(this.player, this.collected === this.totalGears);
    movePlayer(this.player, this.keys);
    handleJump(this.player, this.keys, this.jump, timeMs);
    updatePlayerAnimation(this.player);
  }

  private updateScore() {
    const score = document.querySelector("#score")!;
    const progress = this.collected + " / " + this.totalGears;
    if (this.collected === this.totalGears) {
      score.textContent = progress + "  •  ALL GEARS FOUND";
    } else {
      score.textContent = "GEARS " + progress;
    }
  }
}
