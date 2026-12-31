import Phaser from "phaser";
import { showCyberspace } from "./laptop";

export type Chapter = "Garage" | "Flight" | "Career" | "Rooftop";

export class Boot extends Phaser.Scene {
  constructor(private chapter: Chapter) {
    super("Boot");
  }

  preload() {
    this.load.image("career", "career.png");
    this.load.image("rooftop", "rooftop.png");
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
    if (this.chapter === "Flight") {
      showCyberspace(this);
    } else {
      this.scene.start(this.chapter);
    }
  }
}
