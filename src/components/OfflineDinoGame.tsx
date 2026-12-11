import { useCallback, useEffect, useRef, useState } from "react";

type Obstacle = { x: number; width: number; height: number; variant: number };

const DINO_WIDTH = 36;
const DINO_HEIGHT = 38;
const DINO_LEFT = 34;
const GRAVITY = 2200;
const JUMP_VELOCITY = 590;
const START_SPEED = 260;
const MAX_SPEED = 560;
const GROUND_OFFSET = 30;

const dinoBody = [
  ".............#######",
  "............########",
  "............###.####",
  "............########",
  "............#####...",
  "............########",
  "............#######.",
  "##..........########",
  "###........#########",
  "####......##########",
  "#####....###########",
  ".###################",
  "..#################.",
  "...###############..",
  "....#############...",
  ".....###########....",
  "......#########.....",
];

const dinoLegs = [
  [".......###..###.....", ".......##....##.....", "......###....###...."],
  [".......###..###.....", "......##......##....", ".....##........##..."],
  [".......###..###.....", ".......##....##.....", "........##..##......"],
];

function drawDino(
  context: CanvasRenderingContext2D,
  x: number,
  top: number,
  frame: number,
) {
  const pixel = DINO_WIDTH / 20;
  const legs = dinoLegs[frame];
  const rows = [...dinoBody, ...legs];

  context.fillStyle = "#d8d4cc";
  rows.forEach((row, rowIndex) => {
    for (let column = 0; column < row.length; column += 1) {
      if (row[column] === "#") {
        context.fillRect(
          Math.round(x + column * pixel),
          Math.round(top + rowIndex * pixel),
          Math.ceil(pixel),
          Math.ceil(pixel),
        );
      }
    }
  });

  context.fillStyle = "#d97757";
  context.fillRect(
    Math.round(x + 15 * pixel),
    Math.round(top + 2 * pixel),
    Math.ceil(pixel),
    Math.ceil(pixel),
  );
}

function stem(
  context: CanvasRenderingContext2D,
  x: number,
  ground: number,
  height: number,
  leftArm: boolean,
  rightArm: boolean,
) {
  const unit = 3;
  const top = ground - height;
  context.fillRect(x, top, unit, height);

  if (leftArm) {
    const armY = top + Math.round(height * 0.4);
    context.fillRect(x - unit * 3, armY, unit * 3, unit);
    context.fillRect(x - unit * 3, armY - unit * 2, unit, unit * 2);
  }
  if (rightArm) {
    const armY = top + Math.round(height * 0.55);
    context.fillRect(x + unit, armY, unit * 3, unit);
    context.fillRect(x + unit * 3, armY - unit * 3, unit, unit * 3);
  }
}

function drawCactus(
  context: CanvasRenderingContext2D,
  obstacle: Obstacle,
  ground: number,
) {
  const x = obstacle.x;
  const unit = 3;
  context.fillStyle = "#5f9e70";

  if (obstacle.variant === 0) {
    stem(context, x + unit, ground, obstacle.height, true, true);
  } else if (obstacle.variant === 1) {
    stem(context, x + unit * 2, ground, obstacle.height, true, false);
    stem(context, x + unit * 5, ground, obstacle.height - 9, false, true);
  } else if (obstacle.variant === 2) {
    stem(context, x + unit * 3, ground, obstacle.height, false, true);
    stem(context, x + unit * 6, ground, obstacle.height - 5, true, false);
  } else {
    stem(context, x + unit, ground, obstacle.height - 6, true, false);
    stem(context, x + unit * 4, ground, obstacle.height, true, true);
    stem(context, x + unit * 7, ground, obstacle.height - 10, false, true);
  }
}

function drawMountainLayer(
  context: CanvasRenderingContext2D,
  width: number,
  ground: number,
  offset: number,
  step: number,
  amplitude: number,
  color: string,
) {
  context.fillStyle = color;
  const shift = ((offset % step) + step) % step;

  for (let x = shift - step; x < width + step; x += step) {
    context.beginPath();
    context.moveTo(x, ground);
    context.lineTo(x + step * 0.5, ground - amplitude);
    context.lineTo(x + step, ground);
    context.closePath();
    context.fill();
  }
}

function drawCloud(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
) {
  const unit = 3 * scale;
  context.fillStyle = "#333333";
  context.fillRect(x, y, unit * 7, unit);
  context.fillRect(x + unit, y - unit, unit * 5, unit);
  context.fillRect(x + unit * 3, y - unit * 2, unit * 2, unit);
  context.fillStyle = "#2a2a2a";
  context.fillRect(x + unit, y + unit, unit * 2, unit);
}

type GameState = {
  width: number;
  height: number;
  ground: number;
  y: number;
  velocity: number;
  speed: number;
  distance: number;
  spawnIn: number;
  obstacles: Obstacle[];
  score: number;
  highScore: number;
  gameOver: boolean;
  frame: number;
};

const storedHighScore = () => {
  try {
    return Number(window.localStorage.getItem("portfolio:dino-high-score")) || 0;
  } catch {
    return 0;
  }
};

function createGameState(): GameState {
  return {
    width: 0,
    height: 0,
    ground: 0,
    y: 0,
    velocity: 0,
    speed: START_SPEED,
    distance: 0,
    spawnIn: 460,
    obstacles: [],
    score: 0,
    highScore: storedHighScore(),
    gameOver: false,
    frame: 0,
  };
}

function makeObstacle(x: number): Obstacle {
  const variant = Math.floor(Math.random() * 4);
  const widths = [12, 21, 26, 30];
  const heights = [27, 39, 34, 24];
  return { x, width: widths[variant], height: heights[variant], variant };
}

export function OfflineDinoGame({ onExit }: { onExit: () => void }) {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<GameState>(createGameState());
  const actionRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const state = stateRef.current;
      state.width = rect.width;
      state.height = rect.height;
      state.ground = rect.height - GROUND_OFFSET;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(wrapper);
    resize();

    let animation = 0;
    let previous = performance.now();

    const loop = (now: number) => {
      const state = stateRef.current;
      const delta = Math.min((now - previous) / 1000, 0.05);
      previous = now;

      if (!state.gameOver) {
        state.frame += delta * 12;
        state.speed = Math.min(MAX_SPEED, state.speed + delta * 11);
        state.distance += state.speed * delta;
        state.velocity -= GRAVITY * delta;
        state.y = Math.max(0, state.y + state.velocity * delta);
        if (state.y === 0) state.velocity = 0;

        state.spawnIn -= state.speed * delta;
        if (state.spawnIn <= 0) {
          state.obstacles.push(makeObstacle(state.width + 24));
          state.spawnIn =
            170 + Math.random() * 230 + (state.speed - START_SPEED) * 0.6;
        }

        state.obstacles = state.obstacles.filter((obstacle) => {
          obstacle.x -= state.speed * delta;
          return obstacle.x + obstacle.width > -10;
        });

        const dinoBox = {
          left: DINO_LEFT + 4,
          right: DINO_LEFT + DINO_WIDTH - 5,
          top: state.ground - DINO_HEIGHT - state.y + 4,
          bottom: state.ground - state.y - 3,
        };

        for (const obstacle of state.obstacles) {
          const box = {
            left: obstacle.x + 2,
            right: obstacle.x + obstacle.width - 2,
            top: state.ground - obstacle.height + 3,
            bottom: state.ground,
          };
          if (
            dinoBox.left < box.right &&
            dinoBox.right > box.left &&
            dinoBox.top < box.bottom &&
            dinoBox.bottom > box.top
          ) {
            state.gameOver = true;
            if (state.score > state.highScore) {
              state.highScore = state.score;
              try {
                window.localStorage.setItem(
                  "portfolio:dino-high-score",
                  String(state.score),
                );
              } catch {
                // Private browsing can reject storage.
              }
            }
            setGameOver(true);
            setHighScore(state.highScore);
            break;
          }
        }

        const nextScore = Math.floor(state.distance / 18);
        if (nextScore !== state.score) {
          state.score = nextScore;
          setScore(nextScore);
        }
      }

      const { width, height, ground } = state;

      const sky = context.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, "#141414");
      sky.addColorStop(1, "#0e0e0e");
      context.fillStyle = sky;
      context.fillRect(0, 0, width, height);

      context.fillStyle = "#252525";
      context.beginPath();
      context.arc(width * 0.82, height * 0.22, 14, 0, Math.PI * 2);
      context.fill();

      drawMountainLayer(
        context,
        width,
        ground,
        state.distance * 0.06,
        190,
        Math.min(54, ground * 0.42),
        "#1d1d1d",
      );
      drawMountainLayer(
        context,
        width,
        ground,
        state.distance * 0.12 + 90,
        130,
        Math.min(34, ground * 0.26),
        "#262626",
      );

      for (let index = 0; index < 4; index += 1) {
        const span = width + 160;
        const raw = width * (0.15 + index * 0.27) - state.distance * 0.04;
        const cloudX = ((raw % span) + span) % span - 80;
        drawCloud(
          context,
          cloudX,
          height * (0.12 + (index % 2) * 0.13),
          1 + (index % 2) * 0.3,
        );
      }

      context.strokeStyle = "#4a4a4a";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(0, ground + 0.5);
      context.lineTo(width, ground + 0.5);
      context.stroke();

      context.fillStyle = "#3a3a3a";
      for (let x = -(state.distance % 46); x < width; x += 46) {
        context.fillRect(Math.round(x), ground + 5, 9, 1);
        context.fillRect(Math.round(x + 22), ground + 9, 4, 1);
      }

      for (const obstacle of state.obstacles) {
        drawCactus(context, obstacle, ground);
      }

      const legFrame = state.gameOver
        ? 0
        : state.y > 0
          ? 2
          : Math.abs(Math.floor(state.frame)) % 2;
      drawDino(
        context,
        DINO_LEFT,
        ground - DINO_HEIGHT - state.y,
        legFrame,
      );

      animation = requestAnimationFrame(loop);
    };

    animation = requestAnimationFrame(loop);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animation);
    };
  }, []);

  const resetGame = useCallback(() => {
    const state = stateRef.current;
    state.y = 0;
    state.velocity = 0;
    state.speed = START_SPEED;
    state.distance = 0;
    state.spawnIn = 460;
    state.obstacles = [];
    state.score = 0;
    state.gameOver = false;
    setScore(0);
    setGameOver(false);
  }, []);

  const act = useCallback(() => {
    const state = stateRef.current;
    if (state.gameOver) {
      resetGame();
      return;
    }
    if (state.y === 0) {
      state.velocity = JUMP_VELOCITY;
    }
  }, [resetGame]);

  useEffect(() => {
    actionRef.current = act;
  }, [act]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.ctrlKey && event.key.toLowerCase() === "c") {
        event.preventDefault();
        event.stopPropagation();
        onExit();
        return;
      }
      if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
        actionRef.current();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onExit]);

  useEffect(() => {
    setHighScore(stateRef.current.highScore);
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 font-mono text-[11px] text-text">
      <div className="flex items-center justify-between text-[10px] tracking-[0.14em] uppercase">
        <span className="text-dim">Offline runner</span>
        <span className="flex items-center gap-3 tabular-nums">
          <span className="text-faint">HI {String(highScore).padStart(3, "0")}</span>
          <span className="text-text">{String(score).padStart(3, "0")}</span>
        </span>
      </div>

      <div
        ref={wrapperRef}
        onClick={act}
        className="relative min-h-0 flex-1 cursor-pointer overflow-hidden rounded-sm border border-line bg-[#101010]"
      >
        <canvas ref={canvasRef} className="block" aria-hidden="true" />
        {gameOver ? (
          <div className="absolute inset-0 grid place-items-center bg-[#101010]/80">
            <div className="text-center">
              <p className="text-[13px] font-semibold tracking-[0.18em] text-[#f85149]">
                GAME OVER
              </p>
              <p className="mt-1 text-[10px] text-dim">
                Score {score} · space to restart
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="text-faint">
          <kbd className="rounded border border-line px-1 text-text">space</kbd>{" "}
          jump ·{" "}
          <kbd className="rounded border border-line px-1 text-text">
            ctrl+c
          </kbd>{" "}
          quit
        </span>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={act}
            className="rounded-sm border border-line px-2 py-1 text-text transition-colors hover:border-brand hover:text-white"
          >
            {gameOver ? "Restart" : "Jump"}
          </button>
          <button
            type="button"
            onClick={onExit}
            className="rounded-sm border border-line px-2 py-1 text-faint transition-colors hover:border-[#f85149] hover:text-white"
          >
            Quit
          </button>
        </div>
      </div>
    </div>
  );
}
