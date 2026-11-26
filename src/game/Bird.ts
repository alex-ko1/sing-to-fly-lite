import Phaser from 'phaser';

const GRAVITY = 900;   // constant downward pull
const LIFT = 2200;     // upward force at full volume → hover at volume ≈ 0.41
const DRAG = 2;        // damping so movement is smooth, not twitchy
const MAX_UP = 480, MAX_DOWN = 560;

export function makeBirdTextures(s: Phaser.Scene) {
  if (s.textures.exists('bird0')) return;
  const g = s.make.graphics({ x: 0, y: 0 }, false);
  const draw = (key: string, wingY: number) => {
    g.clear();
    g.fillStyle(0xf5b800).fillTriangle(10, 22, 0, 14, 2, 32);
    g.fillStyle(0xffd23f).fillCircle(26, 24, 19);
    g.fillStyle(0xfff3b0).fillEllipse(24, 33, 24, 11);
    g.fillStyle(0xff8a3d).fillEllipse(17, wingY, 22, 14);
    g.fillStyle(0xffffff).fillCircle(36, 18, 7);
    g.fillStyle(0x222222).fillCircle(38, 18, 3.5);
    g.fillStyle(0xff8a3d).fillTriangle(42, 24, 57, 28, 42, 33);
    g.generateTexture(key, 60, 46);
  };
  draw('bird0', 32); draw('bird1', 15);
  g.clear().fillStyle(0xffffff).fillCircle(6, 6, 6).generateTexture('spark', 12, 12);
  g.destroy();
}

export class Bird extends Phaser.Physics.Arcade.Sprite {
  private vy = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'bird0');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);            // gravity is applied manually, together with the voice force
    body.setCircle(15, 11, 8);
    this.setCollideWorldBounds(true);       // only the top edge is solid (see GameScene)
    this.setDepth(10);
    if (!scene.anims.exists('flap')) scene.anims.create({ key: 'flap', frames: [{ key: 'bird0' }, { key: 'bird1' }], frameRate: 8, repeat: -1 });
    this.play('flap');
  }

  /** volume: 0..1. Quiet → falls, ~0.4 → hovers, loud → climbs. */
  applyVoice(volume: number, dt: number) {
    const body = this.body as Phaser.Physics.Arcade.Body;
    const accel = GRAVITY - volume * LIFT;
    this.vy = Phaser.Math.Clamp(this.vy + (accel - this.vy * DRAG) * dt, -MAX_UP, MAX_DOWN);
    if (body.blocked.up && this.vy < 0) this.vy = 0;
    body.setVelocityY(this.vy);
    this.angle += (Phaser.Math.Clamp(this.vy * 0.1, -25, 60) - this.angle) * Math.min(1, dt * 10);
  }

  freeze() { (this.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0); this.anims.stop(); }
}
