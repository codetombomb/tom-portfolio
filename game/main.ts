import Phaser from "phaser";

class Garage extends Phaser.Scene {
  hero!: Phaser.Physics.Arcade.Sprite;
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  count = 0;
  preload() {
    this.load.image("shop", "shop.png");
    this.load.spritesheet("hero", "tom.png", {
      frameWidth: 512,
      frameHeight: 512,
    });
  }
  create() {
    this.count = 0;
    this.score();
    const cam = this.cameras.main;
    cam.setBounds(0, 0, 2560, 540);
    this.physics.world.setBounds(0, 0, 2560, 540);
    const rect = (x: number, y: number, w: number, h: number, c: number) =>
      this.add.rectangle(x, y, w, h, c).setOrigin(0);
    const label = (
      x: number,
      y: number,
      t: string,
      size = 18,
      color = "#fff1cf",
    ) =>
      this.add.text(x, y, t, {
        fontFamily: "monospace",
        fontStyle: "bold",
        fontSize: size + "px",
        color,
      });
    const sheet = this.textures.get("shop");
    if (!sheet.has("bike")) {
      sheet.add("bike", 0, 0, 530, 500, 300);
      sheet.add("tools", 0, 517, 515, 315, 320);
      sheet.add("tires", 0, 920, 510, 280, 325);
      sheet.add("gear", 0, 420, 887, 320, 320);
    }
    rect(0, 0, 2560, 540, 0x241933);
    for (let i = 0; i < 8; i++) {
      const x = i * 320;
      rect(x + 24, 83, 276, 215, 0x100f22);
      for (let j = 0; j < 20; j++)
        rect(
          x + 30,
          90 + j * 10,
          264,
          10,
          Phaser.Display.Color.GetColor(104 + j * 7, 54 + j * 4, 148 - j * 3),
        );
      for (let j = 0; j < 11; j++) {
        const h = 32 + ((j * 73 + i * 41) % 91);
        rect(x + 30 + j * 24, 290 - h, 24, h, 0x392451);
        for (let k = 12; k < h; k += 16)
          rect(x + 35 + j * 24, 290 - k, 6, 5, 0xac6082);
      }
      for (let j = 1; j < 4; j++) rect(x + 26 + j * 66, 88, 6, 206, 0x19152e);
      rect(x + 24, 180, 276, 7, 0x19152e);
      rect(x, 0, 16, 480, 0x130f24);
      rect(x + 3, 0, 3, 480, 0x493256);
      rect(x + 60, 0, 3, 47, 0x100e20);
      rect(x + 250, 0, 3, 47, 0x100e20);
      rect(x + 44, 45, 225, 14, 0x100e20);
      rect(x + 52, 55, 209, 6, 0xffdc9e);
      rect(x + 16, 310, 304, 8, 0xa24463);
      rect(x + 16, 324, 304, 3, 0xa24463);
      this.add
        .image(x + 175, 481, "shop", ["bike", "tools", "tires"][i % 3])
        .setOrigin(0.5, 1)
        .setScale(0.43)
        .setTint(0xb4a0c9);
    }
    rect(0, 480, 2560, 60, 0x100d20);
    rect(0, 480, 2560, 6, 0xbc91ac);
    for (let x = 0; x < 2560; x += 64) rect(x, 497, 54, 4, 0x493256);
    rect(34, 105, 252, 66, 0x171125);
    label(48, 112, "TOM’S GARAGE", 28, "#c1ff66");
    label(50, 146, "2009 – 2019     >>>", 16);
    const floors = this.physics.add.staticGroup();
    const floor = (x: number, y: number, w: number) => {
      const slab = rect(x, y, w, 22, 0x100c1c);
      floors.add(slab);
      if (y !== 480) {
        rect(x, y, w, 5, 0xffda86);
        for (let j = 6; j < w - 10; j += 22)
          rect(x + j, y + 7, 11, 9, 0xec8552);
      }
    };
    floor(0, 480, 2560);
    const gears = this.physics.add.staticGroup();
    for (const [x, y] of [
      [330, 387],
      [595, 291],
      [945, 385],
      [1330, 322],
      [1660, 235],
      [1970, 367],
    ]) {
      floor(x, y, 178);
      if (x === 1330) continue;
      const g = this.add
        .image(x + 89, y - 42, "shop", "gear")
        .setDisplaySize(40, 40);
      gears.add(g);
      this.tweens.add({
        targets: g,
        y: y - 49,
        duration: 540,
        yoyo: true,
        repeat: -1,
      });
    }
    rect(2260, 310, 270, 107, 0x100d20);
    label(2274, 323, "DEC 2019", 22, "#bcff66");
    label(2274, 357, "I left the shop to\nlearn to code.", 18);
    const p = (this.hero = this.physics.add
      .sprite(96, 424, "hero", 1)
      .setScale(0.22)
      .setCollideWorldBounds(true));
    p.setBodySize(188, 455).setOffset(162, 37);
    this.physics.add.collider(
      p,
      floors,
      undefined,
      (_p, s) =>
        (s as Phaser.GameObjects.Rectangle).y === 480 ||
        (p.body!.velocity.y >= 0 &&
          p.body!.prev.y + p.body!.height <=
            (s as Phaser.GameObjects.Rectangle).y + 2),
    );
    this.physics.add.overlap(p, gears, (_, g) => {
      this.tweens.killTweensOf(g);
      g.destroy();
      this.count++;
      this.score();
    });
    cam.startFollow(p, true, 0.12, 1, -170, 0);
    this.keys = this.input.keyboard!.addKeys(
      "LEFT,RIGHT,A,D,SPACE,W,UP,R",
    ) as typeof this.keys;
  }
  score() {
    document.querySelector("#score")!.textContent =
      this.count === 5
        ? "5 / 5  •  ALL GEARS FOUND"
        : "GEARS " + this.count + " / 5";
  }
  update(t: number) {
    const p = this.hero,
      k = this.keys;
    if (Phaser.Input.Keyboard.JustDown(k.R)) {
      this.scene.restart();
      return;
    }
    const d =
      Number(k.RIGHT.isDown || k.D.isDown) -
      Number(k.LEFT.isDown || k.A.isDown);
    p.setVelocityX(d * 310);
    if (d) p.flipX = d < 0;
    const jump = [k.SPACE, k.W, k.UP].some((b) =>
      Phaser.Input.Keyboard.JustDown(b),
    );
    if (jump && p.body!.blocked.down) p.setVelocityY(-680);
    p.setFrame(
      !p.body!.blocked.down ? 4 : d ? 2 + (Math.floor(t / 115) % 2) : 1,
    );
  }
}
const launch = () =>
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game",
    width: 960,
    height: 540,
    pixelArt: true,
    physics: { default: "arcade", arcade: { gravity: { x: 0, y: 1500 } } },
    scene: Garage,
  });

const title = document.querySelector("section")!;
const level = document.querySelector("main")!;
const resume = document.querySelector("dialog")!;
const options = Array.from(title.querySelectorAll("button"));
let selected = 0;
let game: Phaser.Game | undefined;

function select(index: number) {
  selected = index;
  options.forEach((button, i) =>
    button.classList.toggle("selected", i === index),
  );
}
select(0);
options.forEach((button, i) => {
  button.onpointerenter = button.onfocus = () => select(i);
});
options[0].onclick = () => {
  title.hidden = true;
  level.hidden = false;
  game = launch();
};
options[1].onclick = () => resume.showModal();
window.addEventListener("keydown", (event) => {
  if (resume.open || event.repeat) return;
  if (title.hidden) {
    if (event.key === "Escape") {
      game?.destroy(true);
      level.hidden = true;
      title.hidden = false;
      options[0].focus();
    }
    return;
  }
  if (["ArrowUp", "ArrowDown", "w", "s"].includes(event.key)) {
    event.preventDefault();
    options[1 - selected].focus();
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    options[selected].click();
  }
});
