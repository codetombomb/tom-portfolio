import { touch, takeJump } from "./touch";
import Phaser from "phaser";

const MAX_RUN_SPEED = 310; // Pixels per second
const ACCELERATION = 1800; // Pixels per second squared
const DECELERATION = 2200; // Pixels per second squared
const JUMP_SPEED = 680;
const SHORT_HOP_SPEED = 360;
const COYOTE_TIME_MS = 100;
const JUMP_BUFFER_MS = 120;
const SPAWN = { x: 96, y: 424 };

export const TOM_HEIGHT = 144;
const BODY_SCALE = 0.22;
// The 512px garage frames have transparent space above and below Tom.
const GARAGE_SCALE = TOM_HEIGHT / 481;

export function createPlayer(scene: Phaser.Scene) {
  const player = scene.physics.add.sprite(SPAWN.x, SPAWN.y, "hero", 1);
  const scale = GARAGE_SCALE;
  player.setScale(scale);
  // Keep the original foot position relative to the camera and spawn point.
  const feetBelowCenter = (492 - 256) * BODY_SCALE;
  player.setDisplayOrigin(256, 492 - feetBelowCenter / scale);
  player.setCollideWorldBounds(true);

  // Ignore the transparent padding and trailing hair when landing on platforms.
  const width = 188 * BODY_SCALE / scale;
  const height = 455 * BODY_SCALE / scale;
  player.setBodySize(width, height);
  player.setOffset(256 - width / 2, 492 - height);

  const body = player.body as Phaser.Physics.Arcade.Body;
  body.setMaxVelocityX(MAX_RUN_SPEED);
  player.setDragX(DECELERATION);
  return player;
}

export function bindControls(keyboard: Phaser.Input.Keyboard.KeyboardPlugin) {
  return keyboard.addKeys("LEFT,RIGHT,A,D,SPACE,W,UP,R") as Record<
    "LEFT" | "RIGHT" | "A" | "D" | "SPACE" | "W" | "UP" | "R",
    Phaser.Input.Keyboard.Key
  >;
}

type Controls = ReturnType<typeof bindControls>;
type Player = Phaser.Physics.Arcade.Sprite;

export function movePlayer(player: Player, keys: Controls) {
  const left = touch.x < 0 || keys.LEFT.isDown || keys.A.isDown;
  const right = touch.x > 0 || keys.RIGHT.isDown || keys.D.isDown;

  // With neither or both directions held, let drag bring the player to a stop.
  if (left === right) {
    player.setAccelerationX(0);
  } else if (left) {
    player.setAccelerationX(-ACCELERATION);
    player.setFlipX(true);
  } else {
    player.setAccelerationX(ACCELERATION);
    player.setFlipX(false);
  }
}

export function createJumpState() {
  return {
    lastGroundedMs: -Infinity,
    lastPressMs: -Infinity,
    wasHeld: false,
  };
}

export function handleJump(
  player: Player,
  keys: Controls,
  jump: ReturnType<typeof createJumpState>,
  timeMs: number,
) {
  const body = player.body!;
  const held = touch.held || keys.SPACE.isDown || keys.W.isDown || keys.UP.isDown;
  if (takeJump() || (held && !jump.wasHeld)) {
    jump.lastPressMs = timeMs;
  }
  jump.wasHeld = held;

  if (body.blocked.down && body.velocity.y >= 0) {
    jump.lastGroundedMs = timeMs;
  }

  const pressedRecently = timeMs - jump.lastPressMs <= JUMP_BUFFER_MS;
  const groundedRecently = timeMs - jump.lastGroundedMs <= COYOTE_TIME_MS;
  if (pressedRecently && groundedRecently) {
    player.setVelocityY(-JUMP_SPEED);
    // Consume both windows so a second tap can't trigger a midair jump.
    jump.lastPressMs = -Infinity;
    jump.lastGroundedMs = -Infinity;
  }

  // Upward velocity is negative. Releasing early limits the remaining climb.
  if (!held && body.velocity.y < -SHORT_HOP_SPEED) {
    player.setVelocityY(-SHORT_HOP_SPEED);
  }
}
