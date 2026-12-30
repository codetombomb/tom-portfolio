import { addAmbience } from "./ambience";
import type Phaser from "phaser";
import { LEVEL_WIDTH, FLOOR_Y } from "./layout";

export function drawGarage(scene: Phaser.Scene) {
  const backdrop = scene.add.image(0, 0, "garage").setOrigin(0);
  // The floor starts 668 pixels down in the original artwork.
  const floorInArtwork = 668;
  backdrop.setScale(FLOOR_Y / floorInArtwork);
  backdrop.setTint(0xcabbd7);

  // Match both ends of the panorama to the camera's travel.
  const viewportWidth = scene.cameras.main.width;
  const cameraTravel = LEVEL_WIDTH - viewportWidth;
  const backgroundTravel = backdrop.displayWidth - viewportWidth;
  backdrop.setScrollFactor(backgroundTravel / cameraTravel, 1);
  addAmbience(scene, backdrop);

  drawSign(scene, 34, 105, "TOM’S GARAGE", "2009 – 2019     >>>");
  drawSign(scene, 2260, 105, "DEC 2019", "I left the shop to\nlearn to code.");
}

function drawSign(
  scene: Phaser.Scene,
  x: number,
  y: number,
  heading: string,
  message: string,
) {
  const style = { fontFamily: "monospace", fontStyle: "bold" };
  const height = message.includes("\n") ? 100 : 76;
  scene.add.rectangle(x, y, 264, height, 0x171125).setOrigin(0).setStrokeStyle(3, 0x805080);
  scene.add.text(x + 14, y + 8, heading, {
    ...style, fontSize: "28px", color: "#c1ff66",
  });
  scene.add.text(x + 14, y + 44, message, {
    ...style, fontSize: "18px", color: "#fff1cf",
  });
}
