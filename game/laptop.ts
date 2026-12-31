import { startFlight } from "./flight";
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

export function showCyberspace(scene: Phaser.Scene) {
  scene.scene.pause();
  const stop = startFlight(() => scene.scene.start("Career"));
  scene.events.once("shutdown", stop);
  scene.events.once("destroy", stop);
}
