import type Phaser from "phaser";

const IDLE_ANIMATION = "idle-breathing";
const IDLE_FRAME_MS = 100;
const RUN_ANIMATION = "running";
const PIXELS_PER_STRIDE = 160;
const TAKEOFF_SPEED = 560;
const APEX_SPEED = 110;

function jumpFrame(verticalSpeed: number) {
  // Upward velocity is negative and approaches zero at the apex.
  if (verticalSpeed < -TAKEOFF_SPEED) return 0;
  if (verticalSpeed < -APEX_SPEED) return 1;
  if (verticalSpeed <= APEX_SPEED) return 2;
  return 3;
}

export function registerRunAnimation(scene: Phaser.Scene) {
  if (scene.anims.exists(RUN_ANIMATION)) return;

  // The sheet has uneven cells. Pad each pose to match the idle sprite's
  // 512px frame so switching textures keeps the boots at the same height.
  const sheet = scene.textures.get("run");
  const columnStarts = [0, 444, 887, 1331];
  const rowStarts = [0, 444];
  for (const [row, top] of rowStarts.entries()) {
    for (const [column, left] of columnStarts.entries()) {
      const index = row * columnStarts.length + column;
      const frame = sheet.add(String(index), 0, left, top, 443, 443);
      frame?.setTrim(512, 512, 34, 69, 443, 443);
    }
  }

  // Group the poses by arm swing instead of reading the sheet row by row.
  const stride = [0, 4, 2, 3, 7, 5, 1, 6];
  scene.anims.create({
    key: RUN_ANIMATION,
    frames: stride.map(index => ({ key: "run", frame: String(index) })),
    frameRate: stride.length,
    repeat: -1,
  });
}

export function registerIdleAnimation(scene: Phaser.Scene) {
  // Phaser keeps animations across level restarts.
  if (scene.anims.exists(IDLE_ANIMATION)) return;

  // Phaser adds each hold to the base frame time. Frame 5 is a quick blink.
  const poses = [
    { frame: 0, holdMs: 450 },
    { frame: 1, holdMs: 220 },
    { frame: 2, holdMs: 200 },
    { frame: 3, holdMs: 240 },
    { frame: 2, holdMs: 180 },
    { frame: 1, holdMs: 180 },
    { frame: 4, holdMs: 450 },
    { frame: 5, holdMs: 0 },
    { frame: 4, holdMs: 350 },
  ];
  scene.anims.create({
    key: IDLE_ANIMATION,
    frames: poses.map(({ frame, holdMs }) => ({
      key: "idle",
      frame,
      duration: holdMs,
    })),
    frameRate: 1000 / IDLE_FRAME_MS,
    repeat: -1,
  });
}

export function updatePlayerAnimation(
  player: Phaser.Physics.Arcade.Sprite,
) {
  const body = player.body!;
  if (!body.blocked.down || body.velocity.y < 0) {
    if (player.anims.isPlaying) player.stop();
    player.setTexture("jump", jumpFrame(body.velocity.y));
    return;
  }

  const speed = Math.abs(body.velocity.x);
  if (player.texture.key === "jump" && Number(player.frame.name) < 4) {
    player.anims.timeScale = 1;
    player.play("land");
    return;
  }

  if (player.anims.isPlaying && player.anims.currentAnim?.key === "land") {
    return;
  }

  if (speed === 0) {
    player.anims.timeScale = 1;
    player.play(IDLE_ANIMATION, true);
    return;
  }

  // At normal playback speed the loop lasts one second.
  player.anims.timeScale = speed / PIXELS_PER_STRIDE;
  player.play(RUN_ANIMATION, true);
}
