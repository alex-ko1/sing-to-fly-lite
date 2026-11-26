import Phaser from 'phaser';
import type { MicrophoneManager } from '../audio/MicrophoneManager';
import { Bird, makeBirdTextures } from './Bird';
import { Obstacle } from './Obstacle';

export const W = 1280, H = 720;
const GROUND = H - 24;
const BIRD_X = 260;

export interface SceneData { mic: MicrophoneManager; onScore: (n: number) => void; onGameOver: (n: number) => void }

export class GameScene extends Phaser.Scene {
  private d!: SceneData;
  private bird!: Bird;
  private obstacles: Obstacle[] = [];
  private clouds: Phaser.GameObjects.Ellipse[] = [];
  private score = 0; private since = 200; private nextGap = 450; private elapsed = 0;
  private over = false;

  constructor() { super('Game'); }
  init(d: SceneData) { this.d = d; }

  create() {
    makeBirdTextures(this);
    this.physics.world.setBoundsCollision(false, false, true, false); // only the TOP is solid
    this.cameras.main.setBackgroundColor('#8fd3ff');
    for (let i = 0; i < 6; i++) {
      const c = this.add.ellipse(Phaser.Math.Between(0, W), Phaser.Math.Between(40, 330), Phaser.Math.Between(140, 240), Phaser.Math.Between(50, 80), 0xffffff, 0.85);
      c.setData('s', Phaser.Math.Between(12, 35)); this.clouds.push(c);
    }
    this.add.rectangle(0, GROUND, W, H - GROUND, 0x59c23a).setOrigin(0).setDepth(20);
    this.add.rectangle(0, GROUND, W, 6, 0x2f8f2a).setOrigin(0).setDepth(21);
    this.bird = new Bird(this, BIRD_X, H / 2 - 60);
  }

  update(_: number, delta: number) {
    const dt = Math.min(delta, 50) / 1000;
    this.clouds.forEach(c => { c.x -= c.getData('s') * dt; if (c.x < -150) c.x = W + 150; });
    if (this.over) return;

    this.elapsed += dt;
    this.bird.applyVoice(this.d.mic.getVolume(), dt);

    const speed = Math.min(240 + this.score * 6, 420);
    this.since += speed * dt;
    if (this.since >= this.nextGap) {
      this.since = 0; this.nextGap = Phaser.Math.Between(380, 560);
      // Heights stay below ~36% of the screen, leaving the whole upper area free.
      this.obstacles.push(new Obstacle(this, W + 100, GROUND, Phaser.Math.Between(70, 130), Phaser.Math.Between(90, 260)));
    }

    for (const o of this.obstacles) {
      o.move(speed, dt);
      if (this.physics.overlap(this.bird, o.body)) return this.die();
      if (!o.passed && o.x + o.halfWidth < this.bird.x) { o.passed = true; this.d.onScore(++this.score); }
    }
    this.obstacles = this.obstacles.filter(o => { if (o.x < -200) { o.destroy(); return false; } return true; });

    if (this.bird.y > GROUND - 14) this.die();
  }

  private die() {
    if (this.over) return;
    this.over = true;
    this.bird.freeze();
    this.bird.setTint(0xff6b6b);
    this.cameras.main.shake(250, 0.012);
    const p = this.add.particles(this.bird.x, this.bird.y, 'spark', { speed: { min: 80, max: 260 }, lifespan: 600, scale: { start: 1, end: 0 }, tint: [0xffd23f, 0xffffff, 0xff6b6b], emitting: false }).setDepth(30);
    p.explode(24);
    this.tweens.add({ targets: this.bird, y: GROUND - 14, angle: 90, duration: 450, ease: 'Quad.easeIn' });
    this.time.delayedCall(900, () => this.d.onGameOver(this.score));
  }
}
