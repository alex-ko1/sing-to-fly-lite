import Phaser from 'phaser';

/** A green block standing on the ground. Obstacles are ONLY created at the bottom. */
export class Obstacle {
  readonly body: Phaser.GameObjects.Rectangle;
  private cap: Phaser.GameObjects.Rectangle;
  passed = false;

  constructor(scene: Phaser.Scene, x: number, groundY: number, width: number, height: number) {
    this.body = scene.add.rectangle(x, groundY - height / 2, width, height, 0x4cc13f).setStrokeStyle(4, 0x2f8f2a).setDepth(5);
    this.cap = scene.add.rectangle(x, groundY - height + 9, width + 14, 18, 0x66d94f).setStrokeStyle(4, 0x2f8f2a).setDepth(6);
    scene.physics.add.existing(this.body);
    const b = this.body.body as Phaser.Physics.Arcade.Body;
    b.setAllowGravity(false); b.setImmovable(true);
  }

  get x() { return this.body.x; }
  get halfWidth() { return this.body.width / 2; }

  move(speed: number, dt: number) {
    this.body.x -= speed * dt;
    this.cap.x = this.body.x;
    (this.body.body as Phaser.Physics.Arcade.Body).updateFromGameObject();
  }

  destroy() { this.body.destroy(); this.cap.destroy(); }
}
