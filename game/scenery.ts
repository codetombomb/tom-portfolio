import Phaser from "phaser";
import { LEVEL_WIDTH, FLOOR_Y } from "./layout";

export function drawGarage(scene: Phaser.Scene) {
  const rect = (
    x: number,
    y: number,
    width: number,
    height: number,
    colorValue: number,
  ) => scene.add.rectangle(x, y, width, height, colorValue).setOrigin(0);
  const label = (
    x: number,
    y: number,
    text: string,
    size = 18,
    color = "#fff1cf",
  ) =>
    scene.add.text(x, y, text, {
      fontFamily: "monospace",
      fontStyle: "bold",
      fontSize: size + "px",
      color,
    });

  const bayWidth = 320;
  rect(0, 0, LEVEL_WIDTH, 540, 0x241933);
  for (let bay = 0; bay < LEVEL_WIDTH / bayWidth; bay++) {
    const x = bay * bayWidth;
    drawSunset(x);
    drawSkyline(x, bay);
    drawWorkshopBay(x, bay);
  }
  drawFloorAndSigns();

  function drawSunset(x: number) {
    rect(x + 24, 83, 276, 215, 0x100f22);
    for (let band = 0; band < 20; band++)
      rect(
        x + 30,
        90 + band * 10,
        264,
        10,
        Phaser.Display.Color.GetColor(
          104 + band * 7,
          54 + band * 4,
          148 - band * 3,
        ),
      );
  }
  function drawSkyline(x: number, bay: number) {
    // Vary the skyline between windows while keeping it identical on restart.
    for (let building = 0; building < 11; building++) {
      const height = 32 + ((building * 73 + bay * 41) % 91);
      rect(x + 30 + building * 24, 290 - height, 24, height, 0x392451);
      for (let row = 12; row < height; row += 16)
        rect(x + 35 + building * 24, 290 - row, 6, 5, 0xac6082);
    }
  }
  function drawWorkshopBay(x: number, bay: number) {
    for (let pane = 1; pane < 4; pane++)
      rect(x + 26 + pane * 66, 88, 6, 206, 0x19152e);
    rect(x + 24, 180, 276, 7, 0x19152e);
    rect(x, 0, 16, FLOOR_Y, 0x130f24);
    rect(x + 3, 0, 3, FLOOR_Y, 0x493256);
    rect(x + 60, 0, 3, 47, 0x100e20);
    rect(x + 250, 0, 3, 47, 0x100e20);
    rect(x + 44, 45, 225, 14, 0x100e20);
    rect(x + 52, 55, 209, 6, 0xffdc9e);
    rect(x + 16, 310, 304, 8, 0xa24463);
    rect(x + 16, 324, 304, 3, 0xa24463);
    scene.add
      .image(x + 175, 481, "shop", ["bike", "tools", "tires"][bay % 3])
      .setOrigin(0.5, 1)
      .setScale(0.43)
      .setTint(0xb4a0c9);
  }
  function drawFloorAndSigns() {
    rect(0, FLOOR_Y, LEVEL_WIDTH, 60, 0x100d20);
    rect(0, FLOOR_Y, LEVEL_WIDTH, 6, 0xbc91ac);
    for (let x = 0; x < LEVEL_WIDTH; x += 64) rect(x, 497, 54, 4, 0x493256);
    rect(34, 105, 252, 66, 0x171125);
    label(48, 112, "TOM’S GARAGE", 28, "#c1ff66");
    label(50, 146, "2009 – 2019     >>>", 16);
    rect(2260, 310, 270, 107, 0x100d20);
    label(2274, 323, "DEC 2019", 22, "#bcff66");
    label(2274, 357, "I left the shop to\nlearn to code.", 18);
  }
}
