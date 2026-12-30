import type Phaser from "phaser";
import { drawGarage } from "./scenery";
import { FLOOR_Y, LEVEL_WIDTH, PLATFORM_WIDTH, platforms } from "./layout";

const LANDING_TOLERANCE = 2;
const GEAR_OFFSET = 42;
const BOB_DISTANCE = 7;

function registerShopFrames(scene: Phaser.Scene) {
  // The texture survives a level restart. Coordinates are left, top, width, height.
  const sheet = scene.textures.get("shop");
  if (!sheet.has("bike")) {
    sheet.add("bike", 0, 0, 530, 500, 300);
    sheet.add("tools", 0, 517, 515, 315, 320);
    sheet.add("tires", 0, 920, 510, 280, 325);
    sheet.add("gear", 0, 420, 887, 320, 320);
  }
}

export function buildLevel(scene: Phaser.Scene) {
  registerShopFrames(scene);
  drawGarage(scene);
  const floors = scene.physics.add.staticGroup();
  const gears = scene.physics.add.staticGroup();
  const ground = scene.add
    .rectangle(0, FLOOR_Y, LEVEL_WIDTH, 22, 0x100c1c)
    .setOrigin(0);
  ground.setVisible(false);
  floors.add(ground);

  for (const platform of platforms) {
    floors.add(drawPlatform(scene, platform.x, platform.y));
    if (platform.hasGear) {
      const center = platform.x + PLATFORM_WIDTH / 2;
      gears.add(createGear(scene, center, platform.y - GEAR_OFFSET));
    }
  }
  return { floors, gears };
}

function drawPlatform(scene: Phaser.Scene, x: number, y: number) {
  const platform = scene.add
    .rectangle(x, y, PLATFORM_WIDTH, 22, 0x100c1c)
    .setOrigin(0);
  scene.add.rectangle(x, y, PLATFORM_WIDTH, 5, 0xffda86).setOrigin(0);
  for (let stripe = 6; stripe < PLATFORM_WIDTH - 10; stripe += 22) {
    scene.add.rectangle(x + stripe, y + 7, 11, 9, 0xec8552).setOrigin(0);
  }
  return platform;
}

function createGear(scene: Phaser.Scene, x: number, y: number) {
  const gear = scene.add.image(x, y, "shop", "gear").setDisplaySize(40, 40);
  scene.tweens.add({
    targets: gear,
    y: y - BOB_DISTANCE,
    duration: 540,
    yoyo: true,
    repeat: -1,
  });
  return gear;
}

export function canLand(
  player: Phaser.Physics.Arcade.Sprite,
  platformTop: number,
) {
  if (platformTop === FLOOR_Y) return true;

  // Let the player jump through platforms and land on the way down.
  const body = player.body as Phaser.Physics.Arcade.Body;
  const previousFeet = body.prev.y + body.height;
  const descending = body.velocity.y >= 0;
  return descending && previousFeet <= platformTop + LANDING_TOLERANCE;
}
