import Phaser from "phaser";
import { FLOOR_Y, LEVEL_WIDTH } from "./layout";

// The laptop is painted into the panorama at the end of the camera travel.
const screenX = LEVEL_WIDTH - 84;
const screenY = FLOOR_Y - 156;
const GLOW_RANGE = 350;
const mint = 0x65ffce;

export function createLaptop(scene: Phaser.Scene) {
  const glow = scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
  for (let radius = 12; radius <= 96; radius += 6) {
    glow.fillStyle(mint, 0.045).fillCircle(screenX, screenY, radius);
  }

  function updateGlow(playerX: number) {
    const distance = Math.abs(playerX - screenX);
    glow.setAlpha(Math.max(0, 1 - distance / GLOW_RANGE));
  }

  function pullIn(player: Phaser.Physics.Arcade.Sprite) {
    scene.cameras.main.stopFollow();
    player.disableBody(true, false);
    player.anims.stop();
    player.setFlipX(player.x > screenX);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      showCyberspace(scene);
      return;
    }

    const rays = scene.add.graphics().setDepth(3);
    for (let i = -3; i <= 3; i++) {
      rays.lineStyle(3, mint, 0.7);
      rays.lineBetween(screenX, screenY, player.x + i * 15, player.y - i * 20);
    }
    scene.tweens.add({ targets: rays, alpha: 0.15, duration: 180, yoyo: true, repeat: 3 });
    scene.tweens.add({
      targets: player, x: screenX, y: screenY, scale: 0, angle: 360,
      delay: 280, duration: 1050, ease: "Cubic.easeIn",
      onComplete: () => {
        rays.destroy();
        glitchScreen(scene);
      },
    });
  }

  return { updateGlow, pullIn };
}

function glitchScreen(scene: Phaser.Scene) {
  const bands = scene.add.graphics().setScrollFactor(0).setDepth(20);
  scene.time.addEvent({
    delay: 65, repeat: 5,
    callback: () => {
      bands.clear();
      for (let i = 0; i < 22; i++) {
        const color = i % 2 === 0 ? mint : 0xd043ff;
        bands.fillStyle(color, 0.65).fillRect(Math.random() * 960 - 200, Math.random() * 540, 480, 8);
      }
    },
  });
  scene.time.delayedCall(440, () => showCyberspace(scene));
}

function showCyberspace(scene: Phaser.Scene) {
  const grid = scene.add.graphics().setDepth(30).setScrollFactor(0);
  grid.fillStyle(0x09071e).fillRect(0, 0, 960, 540);
  grid.lineStyle(2, 0x893bff, 0.65);
  for (let x = -960; x <= 1920; x += 96) {
    grid.lineBetween(480, 280, x, 540);
  }
  for (let distance = 8; distance < 260; distance *= 1.45) {
    grid.lineBetween(0, 280 + distance, 960, 280 + distance);
  }
  function label(y: number, text: string, size: number, color: string) {
    scene.add.text(480, y, text, {
      fontFamily: "monospace", fontSize: size + "px", fontStyle: "bold", color,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(31);
  }
  label(126, "> LEVEL 02  /  PREVIEW", 20, "#65ffce");
  label(185, "CYBERSPACE", 68, "#f7efff");
  label(242, "R · Replay garage     ESC · Title", 18, "#ceafff");
}
