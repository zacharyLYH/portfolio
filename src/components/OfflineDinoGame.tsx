import { useCallback, useEffect, useRef, useState } from "react";

type CactusObstacle = {
  x: number;
  width: number;
  height: number;
  variant: number;
};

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

function drawCactusStem(
  context: CanvasRenderingContext2D,
  stemX: number,
  groundY: number,
  stemHeight: number,
  hasLeftArm: boolean,
  hasRightArm: boolean,
) {
  const pixelUnit = 3;
  const stemTop = groundY - stemHeight;
  context.fillRect(stemX, stemTop, pixelUnit, stemHeight);

  if (hasLeftArm) {
    const leftArmY = stemTop + Math.round(stemHeight * 0.4);
    context.fillRect(stemX - pixelUnit * 3, leftArmY, pixelUnit * 3, pixelUnit);
    context.fillRect(
      stemX - pixelUnit * 3,
      leftArmY - pixelUnit * 2,
      pixelUnit,
      pixelUnit * 2,
    );
  }
  if (hasRightArm) {
    const rightArmY = stemTop + Math.round(stemHeight * 0.55);
    context.fillRect(stemX + pixelUnit, rightArmY, pixelUnit * 3, pixelUnit);
    context.fillRect(
      stemX + pixelUnit * 3,
      rightArmY - pixelUnit * 3,
      pixelUnit,
      pixelUnit * 3,
    );
  }
}

function drawCactus(
  context: CanvasRenderingContext2D,
  cactusObstacle: CactusObstacle,
  groundY: number,
) {
  const cactusX = cactusObstacle.x;
  const pixelUnit = 3;
  context.fillStyle = "#5f9e70";

  if (cactusObstacle.variant === 0) {
    drawCactusStem(
      context,
      cactusX + pixelUnit,
      groundY,
      cactusObstacle.height,
      true,
      true,
    );
  } else if (cactusObstacle.variant === 1) {
    drawCactusStem(
      context,
      cactusX + pixelUnit * 2,
      groundY,
      cactusObstacle.height,
      true,
      false,
    );
    drawCactusStem(
      context,
      cactusX + pixelUnit * 5,
      groundY,
      cactusObstacle.height - 9,
      false,
      true,
    );
  } else if (cactusObstacle.variant === 2) {
    drawCactusStem(
      context,
      cactusX + pixelUnit * 3,
      groundY,
      cactusObstacle.height,
      false,
      true,
    );
    drawCactusStem(
      context,
      cactusX + pixelUnit * 6,
      groundY,
      cactusObstacle.height - 5,
      true,
      false,
    );
  } else {
    drawCactusStem(
      context,
      cactusX + pixelUnit,
      groundY,
      cactusObstacle.height - 6,
      true,
      false,
    );
    drawCactusStem(
      context,
      cactusX + pixelUnit * 4,
      groundY,
      cactusObstacle.height,
      true,
      true,
    );
    drawCactusStem(
      context,
      cactusX + pixelUnit * 7,
      groundY,
      cactusObstacle.height - 10,
      false,
      true,
    );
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

type DinoGameState = {
  canvasWidth: number;
  canvasHeight: number;
  groundY: number;
  heightAboveGround: number;
  verticalVelocity: number;
  scrollSpeed: number;
  distanceTravelled: number;
  distanceUntilNextSpawn: number;
  cactusObstacles: CactusObstacle[];
  currentScore: number;
  bestScore: number;
  isGameOver: boolean;
  legAnimationFrame: number;
};

const readStoredHighScore = () => {
  try {
    return Number(window.localStorage.getItem("portfolio:dino-high-score")) || 0;
  } catch {
    return 0;
  }
};

function createInitialDinoGameState(): DinoGameState {
  return {
    canvasWidth: 0,
    canvasHeight: 0,
    groundY: 0,
    heightAboveGround: 0,
    verticalVelocity: 0,
    scrollSpeed: START_SPEED,
    distanceTravelled: 0,
    distanceUntilNextSpawn: 460,
    cactusObstacles: [],
    currentScore: 0,
    bestScore: readStoredHighScore(),
    isGameOver: false,
    legAnimationFrame: 0,
  };
}

function makeCactusObstacle(cactusStartX: number): CactusObstacle {
  const cactusVariant = Math.floor(Math.random() * 4);
  const cactusWidths = [12, 21, 26, 30];
  const cactusHeights = [27, 39, 34, 24];
  return {
    x: cactusStartX,
    width: cactusWidths[cactusVariant],
    height: cactusHeights[cactusVariant],
    variant: cactusVariant,
  };
}

export function OfflineDinoGame({
  onExitGame,
}: {
  onExitGame: () => void;
}) {
  const [initialGameState] = useState(createInitialDinoGameState);
  const [displayedScore, setDisplayedScore] = useState(0);
  const [displayedBestScore, setDisplayedBestScore] = useState(
    initialGameState.bestScore,
  );
  const [isGameOver, setIsGameOver] = useState(false);
  const gameCanvasRef = useRef<HTMLCanvasElement>(null);
  const gameWrapperRef = useRef<HTMLDivElement>(null);
  const gameStateRef = useRef(initialGameState);
  const jumpOrRestartRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = gameCanvasRef.current;
    const wrapper = gameWrapperRef.current;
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

      const gameState = gameStateRef.current;
      gameState.canvasWidth = rect.width;
      gameState.canvasHeight = rect.height;
      gameState.groundY = rect.height - GROUND_OFFSET;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(wrapper);
    resize();

    let animation = 0;
    let previous = performance.now();

    const loop = (now: number) => {
      const gameState = gameStateRef.current;
      const delta = Math.min((now - previous) / 1000, 0.05);
      previous = now;

      if (!gameState.isGameOver) {
        gameState.legAnimationFrame += delta * 12;
        gameState.scrollSpeed = Math.min(MAX_SPEED, gameState.scrollSpeed + delta * 11);
        gameState.distanceTravelled += gameState.scrollSpeed * delta;
        gameState.verticalVelocity -= GRAVITY * delta;
        gameState.heightAboveGround = Math.max(0, gameState.heightAboveGround + gameState.verticalVelocity * delta);
        if (gameState.heightAboveGround === 0) gameState.verticalVelocity = 0;

        gameState.distanceUntilNextSpawn -= gameState.scrollSpeed * delta;
        if (gameState.distanceUntilNextSpawn <= 0) {
          gameState.cactusObstacles.push(
            makeCactusObstacle(gameState.canvasWidth + 24),
          );
          gameState.distanceUntilNextSpawn =
            170 + Math.random() * 230 + (gameState.scrollSpeed - START_SPEED) * 0.6;
        }

        gameState.cactusObstacles = gameState.cactusObstacles.filter(
          (cactusObstacle) => {
            cactusObstacle.x -= gameState.scrollSpeed * delta;
            return cactusObstacle.x + cactusObstacle.width > -10;
          },
        );

        const dinoHitBox = {
          left: DINO_LEFT + 4,
          right: DINO_LEFT + DINO_WIDTH - 5,
          top:
            gameState.groundY - DINO_HEIGHT - gameState.heightAboveGround + 4,
          bottom: gameState.groundY - gameState.heightAboveGround - 3,
        };

        for (const cactusObstacle of gameState.cactusObstacles) {
          const obstacleHitBox = {
            left: cactusObstacle.x + 2,
            right: cactusObstacle.x + cactusObstacle.width - 2,
            top: gameState.groundY - cactusObstacle.height + 3,
            bottom: gameState.groundY,
          };
          if (
            dinoHitBox.left < obstacleHitBox.right &&
            dinoHitBox.right > obstacleHitBox.left &&
            dinoHitBox.top < obstacleHitBox.bottom &&
            dinoHitBox.bottom > obstacleHitBox.top
          ) {
            gameState.isGameOver = true;
            if (gameState.currentScore > gameState.bestScore) {
              gameState.bestScore = gameState.currentScore;
              try {
                window.localStorage.setItem(
                  "portfolio:dino-high-score",
                  String(gameState.currentScore),
                );
              } catch {
                // Private browsing can reject storage.
              }
            }
            setIsGameOver(true);
            setDisplayedBestScore(gameState.bestScore);
            break;
          }
        }

        const nextDisplayedScore = Math.floor(
          gameState.distanceTravelled / 18,
        );
        if (nextDisplayedScore !== gameState.currentScore) {
          gameState.currentScore = nextDisplayedScore;
          setDisplayedScore(nextDisplayedScore);
        }
      }

      const {
        canvasWidth: width,
        canvasHeight: height,
        groundY: ground,
      } = gameState;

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
        gameState.distanceTravelled * 0.06,
        190,
        Math.min(54, ground * 0.42),
        "#1d1d1d",
      );
      drawMountainLayer(
        context,
        width,
        ground,
        gameState.distanceTravelled * 0.12 + 90,
        130,
        Math.min(34, ground * 0.26),
        "#262626",
      );

      for (let index = 0; index < 4; index += 1) {
        const span = width + 160;
        const raw = width * (0.15 + index * 0.27) - gameState.distanceTravelled * 0.04;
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
      for (let x = -(gameState.distanceTravelled % 46); x < width; x += 46) {
        context.fillRect(Math.round(x), ground + 5, 9, 1);
        context.fillRect(Math.round(x + 22), ground + 9, 4, 1);
      }

      for (const cactusObstacle of gameState.cactusObstacles) {
        drawCactus(context, cactusObstacle, ground);
      }

      const dinoLegFrame = gameState.isGameOver
        ? 0
        : gameState.heightAboveGround > 0
          ? 2
          : Math.abs(Math.floor(gameState.legAnimationFrame)) % 2;
      drawDino(
        context,
        DINO_LEFT,
        ground - DINO_HEIGHT - gameState.heightAboveGround,
        dinoLegFrame,
      );

      animation = requestAnimationFrame(loop);
    };

    animation = requestAnimationFrame(loop);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animation);
    };
  }, []);

  const resetDinoGame = useCallback(() => {
    const gameState = gameStateRef.current;
    gameState.heightAboveGround = 0;
    gameState.verticalVelocity = 0;
    gameState.scrollSpeed = START_SPEED;
    gameState.distanceTravelled = 0;
    gameState.distanceUntilNextSpawn = 460;
    gameState.cactusObstacles = [];
    gameState.currentScore = 0;
    gameState.isGameOver = false;
    setDisplayedScore(0);
    setIsGameOver(false);
  }, []);

  const jumpOrRestart = useCallback(() => {
    const gameState = gameStateRef.current;
    if (gameState.isGameOver) {
      resetDinoGame();
      return;
    }
    if (gameState.heightAboveGround === 0) {
      gameState.verticalVelocity = JUMP_VELOCITY;
    }
  }, [resetDinoGame]);

  useEffect(() => {
    jumpOrRestartRef.current = jumpOrRestart;
  }, [jumpOrRestart]);

  useEffect(() => {
    const handleGameKeyDown = (keyboardEvent: globalThis.KeyboardEvent) => {
      if (keyboardEvent.ctrlKey && keyboardEvent.key.toLowerCase() === "c") {
        keyboardEvent.preventDefault();
        keyboardEvent.stopPropagation();
        onExitGame();
        return;
      }
      if (keyboardEvent.code === "Space" || keyboardEvent.code === "ArrowUp") {
        keyboardEvent.preventDefault();
        jumpOrRestartRef.current();
      }
    };

    window.addEventListener("keydown", handleGameKeyDown, true);
    return () => window.removeEventListener("keydown", handleGameKeyDown, true);
  }, [onExitGame]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 font-mono text-[11px] text-text">
      <div className="flex items-center justify-between text-[10px] tracking-[0.14em] uppercase">
        <span className="text-dim">Offline runner</span>
        <span className="flex items-center gap-3 tabular-nums">
          <span className="text-faint">
            HI {String(displayedBestScore).padStart(3, "0")}
          </span>
          <span className="text-text">
            {String(displayedScore).padStart(3, "0")}
          </span>
        </span>
      </div>

      <div
        ref={gameWrapperRef}
        onClick={jumpOrRestart}
        className="relative min-h-0 flex-1 cursor-pointer overflow-hidden rounded-sm border border-line bg-[#101010]"
      >
        <canvas ref={gameCanvasRef} className="block" aria-hidden="true" />
        {isGameOver ? (
          <div className="absolute inset-0 grid place-items-center bg-[#101010]/80">
            <div className="text-center">
              <p className="text-[13px] font-semibold tracking-[0.18em] text-[#f85149]">
                GAME OVER
              </p>
              <p className="mt-1 text-[10px] text-dim">
                Score {displayedScore} · space to restart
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
            onClick={jumpOrRestart}
            className="rounded-sm border border-line px-2 py-1 text-text transition-colors hover:border-brand hover:text-white"
          >
            {isGameOver ? "Restart" : "Jump"}
          </button>
          <button
            type="button"
            onClick={onExitGame}
            className="rounded-sm border border-line px-2 py-1 text-faint transition-colors hover:border-[#f85149] hover:text-white"
          >
            Quit
          </button>
        </div>
      </div>
    </div>
  );
}
