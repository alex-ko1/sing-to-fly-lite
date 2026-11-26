export function GameOverScreen({ score, onAgain, onMenu, loading, error }: { score: number; onAgain: () => void; onMenu: () => void; loading: boolean; error: string | null }) {
  return (
    <div className="screen">
      <h1 className="over">GAME OVER</h1>
      <p className="lead">Final score</p>
      <div className="final">{score}</div>
      <div className="row">
        <button className="btn" onClick={onAgain} disabled={loading}>Play Again</button>
        <button className="btn alt" onClick={onMenu}>Main Menu</button>
      </div>
      {error && <div className="error">{error}</div>}
    </div>
  );
}
