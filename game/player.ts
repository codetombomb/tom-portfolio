import Phaser from "phaser";

const MAX_RUN_SPEED = 310; // Pixels per second
const ACCELERATION = 1800; // Pixels per second squared
const DECELERATION = 2200; // Pixels per second squared
const JUMP_SPEED = 680;
const SHORT_HOP_SPEED = 360;
const COYOTE_TIME_MS = 100;
const JUMP_BUFFER_MS = 120;
const SPAWN = { x: 96, y: 424 };

export function createPlayer(scene: Phaser.Scene) {
  const player = scene.physics.add.sprite(SPAWN.x, SPAWN.y, "hero", 1);
  player.setScale(0.22);
  player.setCollideWorldBounds(true);

  // Ignore the transparent padding and trailing hair when landing on platforms.
  player.setBodySize(188, 455);
  player.setOffset(162, 37);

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
  const left = keys.LEFT.isDown || keys.A.isDown;
  const right = keys.RIGHT.isDown || keys.D.isDown;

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
  const held = keys.SPACE.isDown || keys.W.isDown || keys.UP.isDown;
  if (held && !jump.wasHeld) {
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
