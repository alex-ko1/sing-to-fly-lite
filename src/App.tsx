import { useEffect, useState } from 'react';
import { MicrophoneManager, MicError } from './audio/MicrophoneManager';
import { StartScreen } from './components/StartScreen';
import { GameUI } from './components/GameUI';
import { GameOverScreen } from './components/GameOverScreen';

type Screen = 'start' | 'playing' | 'over';

export default function App() {
  const [mic] = useState(() => new MicrophoneManager());
  const [screen, setScreen] = useState<Screen>('start');
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => mic.stop(), [mic]); // release the mic if the page/app is left

  // Must be called from a click: browsers only show the permission prompt after a user gesture.
  const start = async () => {
    setLoading(true); setError(null);
    try { await mic.start(); setScreen('playing'); }
    catch (e) { setError(e instanceof MicError ? e.message : 'Could not start the microphone.'); }
    finally { setLoading(false); }
  };
  const finish = (s: number) => { mic.stop(); setScore(s); setScreen('over'); };

  return (
    <>
      {screen === 'start' && <StartScreen onStart={start} loading={loading} error={error} />}
      {screen === 'playing' && <GameUI mic={mic} onGameOver={finish} />}
      {screen === 'over' && <GameOverScreen score={score} onAgain={start} onMenu={() => { setError(null); setScreen('start'); }} loading={loading} error={error} />}
    </>
  );
}
