import Phaser from "phaser";
import { TOM_HEIGHT } from "./player";
import { FLOOR_Y } from "./layout";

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

export function createBusinessTom(scene: Phaser.Scene) {
  registerBusinessTom(scene);
  return scene.add.sprite(96, FLOOR_Y, "business").setOrigin(0.5, 1).setScale(IDLE_SCALE).setDepth(2);
}

export function standStill(suit: Phaser.GameObjects.Sprite) {
  suit.stop().setTexture("business").setScale(IDLE_SCALE);
}

export function animateBusinessTom(player: Phaser.Physics.Arcade.Sprite, suit: Phaser.GameObjects.Sprite) {
  const body = player.body!;
  suit.setPosition(body.center.x, body.bottom).setFlipX(player.flipX);
  if (!body.blocked.down || body.velocity.y < 0) {
    suit.stop().setTexture("business-poses", "pass").setScale(RUN_SCALE);
  } else if (Math.abs(body.velocity.x) > 1) {
    suit.setScale(RUN_SCALE).play("business-run", true);
  } else {
    standStill(suit);
  }
}
