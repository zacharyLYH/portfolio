import { useEffect, useRef, useState } from "react";

export function OfflineDinoGame({ onExit }: { onExit: () => void }) {
  const [score, setScore] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const gameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gameRef.current?.focus();
    return () => window.clearTimeout(timer.current);
  }, []);

  const jump = () => {
    if (jumping || gameOver) return;
    setJumping(true);
    timer.current = window.setTimeout(() => setJumping(false), 500);
  };

  const onObstaclePass = () => {
    if (jumping) setScore((current) => current + 1);
    else setGameOver(true);
  };

  const restart = () => {
    setScore(0);
    setGameOver(false);
  };

  return (
    <div
      ref={gameRef}
      tabIndex={0}
      aria-label="Dinosaur jump game"
      onKeyDown={(event) => {
        if (
          event.target === gameRef.current &&
          (event.code === "Space" || event.code === "ArrowUp")
        ) {
          event.preventDefault();
          jump();
        } else if (event.ctrlKey && event.key.toLowerCase() === "c") {
          event.preventDefault();
          onExit();
        }
      }}
      className="flex min-h-0 flex-1 flex-col justify-between rounded-sm border border-line bg-shell p-3 font-mono text-xs text-text outline-none"
    >
      <div className="flex items-center justify-between">
        <span>OFFLINE RUNNER</span>
        <span aria-live="polite">Score: {score}</span>
      </div>
      {gameOver ? <p className="text-center text-[#f85149]">Game over</p> : null}
      <div className="relative mx-auto flex h-16 w-full max-w-xl items-end overflow-hidden border-b border-dim">
        <span
          aria-hidden="true"
          className={`absolute bottom-1 left-5 text-3xl ${jumping ? "dino-jump" : ""}`}
        >
          🦖
        </span>
        <span
          key={gameOver ? "stopped" : "running"}
          aria-hidden="true"
          onAnimationIteration={onObstaclePass}
          className={`dino-obstacle absolute bottom-1 text-xl ${gameOver ? "dino-obstacle-paused" : ""}`}
        >
          🌵
        </span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-faint">Space or ↑ to jump · Ctrl+C to quit</span>
        <button
          type="button"
          onClick={gameOver ? restart : jump}
          className="shrink-0 rounded-sm border border-line px-2 py-1 hover:bg-panel-2"
        >
          {gameOver ? "Restart" : "Jump"}
        </button>
      </div>
    </div>
  );
}
