import type Phaser from "phaser";

const IDLE_FRAME = 1;
const RUN_FRAMES = [2, 3];
const JUMP_FRAME = 4;
const RUN_FRAME_MS = 115;

export function updatePlayerAnimation(
  player: Phaser.Physics.Arcade.Sprite,
  timeMs: number,
) {
  const body = player.body!;
  if (!body.blocked.down) {
    player.setFrame(JUMP_FRAME);
    return;
  }
  if (body.velocity.x === 0) {
    player.setFrame(IDLE_FRAME);
    return;
  }

  const elapsedFrames = Math.floor(timeMs / RUN_FRAME_MS);
  const frameIndex = elapsedFrames % RUN_FRAMES.length;
  player.setFrame(RUN_FRAMES[frameIndex]);
}
