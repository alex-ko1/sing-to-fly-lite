import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { GameScene, W, H } from '../game/GameScene';
import type { MicrophoneManager } from '../audio/MicrophoneManager';

export function GameUI({ mic, onGameOver }: { mic: MicrophoneManager; onGameOver: (score: number) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const game = useRef<Phaser.Game | null>(null);
  const meter = useRef<HTMLDivElement>(null);
  const cb = useRef(onGameOver); cb.current = onGameOver;
  const [score, setScore] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const g = new Phaser.Game({
      type: Phaser.AUTO, parent: host.current!, width: W, height: H, backgroundColor: '#8fd3ff', scene: [],
      physics: { default: 'arcade', arcade: { debug: false } },
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    });
    g.scene.add('Game', GameScene, true, { mic, onScore: setScore, onGameOver: (n: number) => cb.current(n) });
    game.current = g;
    return () => { g.destroy(true); game.current = null; };
  }, [mic]);

  // Volume indicator: updated straight on the DOM every frame.
  useEffect(() => {
    let id = 0;
    const loop = () => { if (meter.current) meter.current.style.height = `${mic.getVolume() * 100}%`; id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [mic]);

  const togglePause = () => {
    const sc = game.current?.scene;
    if (!sc) return;
    if (paused) sc.resume('Game'); else sc.pause('Game');
    setPaused(p => !p);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') togglePause(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  return (
    <div className="game">
      <div ref={host} className="canvas" />
      <div className="score">{score}</div>
      <button className="btn small pause" onClick={togglePause}>{paused ? '▶ Resume' : '⏸ Pause'}</button>
      <div className="vol"><div className="vol-track"><div ref={meter} className="vol-fill" /><div className="vol-hover" /></div><span>🎤</span></div>
      {paused && <div className="paused">PAUSED</div>}
    </div>
  );
}
