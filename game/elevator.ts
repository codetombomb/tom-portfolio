import Phaser from "phaser";
import { FLOOR_Y } from "./layout";

export function addElevator(scene: Phaser.Scene, x: number, arriving = false) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = FLOOR_Y - 180;
  const art = scene.add.graphics();
  art.fillStyle(0x100e24).fillRect(x - 62, top - 36, 124, 216);
  art.lineStyle(3, 0x78729d).strokeRect(x - 60, top - 34, 120, 213);
  art.fillStyle(0x343057).fillRect(x - 50, top, 100, 180);
  art.fillStyle(0xffd997).fillRect(x - 42, top, 84, 5);
  for (const dx of [-53, 50])
    art.fillStyle(0x65f5eb).fillRect(x + dx, top, 3, 180);
  const display = scene.add
    .text(x, top - 17, arriving ? "▲ 46 " : "▲ 03", {
      fontFamily: "monospace",
      fontSize: "18px",
      color: "#bcff66",
    })
    .setOrigin(0.5);
  const doors = [-1, 1].map((side) => {
    const door = scene.add
      .rectangle(x + side * 50, top, 50, 180, 0x524d72)
      .setOrigin(side === -1 ? 0 : 1, 0)
      .setDepth(4)
      .setStrokeStyle(2, 0x211937);
    door.scaleX = arriving ? 1 : 0;
    return door;
  });
  if (arriving) {
    scene.tweens.add({
      targets: doors,
      scaleX: 0,
      duration: reduced ? 0 : 520,
      ease: "Sine.inOut",
    });
  }
  return function ride() {
    if (reduced) {
      scene.scene.start("Rooftop");
      return;
    }
    scene.tweens.add({
      targets: doors,
      scaleX: 1,
      duration: 420,
      ease: "Sine.inOut",
      onComplete: () => {
        scene.tweens.addCounter({
          from: 3,
          to: 46,
          duration: 1450,
          ease: "Sine.inOut",
          onUpdate: (tween) =>
            display.setText(
              "▲ " + String(Math.round(tween.getValue() ?? 3)).padStart(2, "0"),
            ),
          onComplete: () => {
            scene.cameras.main.fadeOut(280, 12, 7, 32);
            scene.time.delayedCall(290, () => scene.scene.start("Rooftop"));
          },
        });
      },
    });
  };
}
