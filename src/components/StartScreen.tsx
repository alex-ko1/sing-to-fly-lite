export function StartScreen({ onStart, loading, error }: { onStart: () => void; loading: boolean; error: string | null }) {
  return (
    <div className="screen">
      <div className="bird-icon">🐤</div>
      <h1>SING TO FLY</h1>
      <p className="lead">Співай голосніше і лети вище!</p>
      <button className="btn" onClick={onStart} disabled={loading}>{loading ? 'Waiting for microphone…' : 'Start Game'}</button>
      {error && <div className="error">{error}</div>}
      {/*<p className="note">🎤 When you press Start, your browser will ask to use the microphone. It only measures how loud you are — nothing is recorded or sent anywhere.</p>*/}
    </div>
  );
}
