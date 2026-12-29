import Phaser from "phaser";

const RUN_SPEED = 310;
const JUMP_SPEED = 680;
const SPAWN = { x: 96, y: 424 };

export function createPlayer(scene: Phaser.Scene) {
  const player = scene.physics.add.sprite(SPAWN.x, SPAWN.y, "hero", 1);
  player.setScale(0.22);
  player.setCollideWorldBounds(true);

  // Ignore the transparent padding and trailing hair when landing on platforms.
  player.setBodySize(188, 455);
  player.setOffset(162, 37);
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

  // Opposite directions cancel each other.
  if (left === right) {
    player.setVelocityX(0);
  } else if (left) {
    player.setVelocityX(-RUN_SPEED);
    player.setFlipX(true);
  } else {
    player.setVelocityX(RUN_SPEED);
    player.setFlipX(false);
  }
}

export function handleJump(player: Player, keys: Controls) {
  const jumpKeys = [keys.SPACE, keys.W, keys.UP];
  const jumpPressed = jumpKeys.some((key) =>
    Phaser.Input.Keyboard.JustDown(key),
  );
  if (jumpPressed && player.body!.blocked.down) {
    // Phaser's vertical axis increases downward.
    player.setVelocityY(-JUMP_SPEED);
  }
}
