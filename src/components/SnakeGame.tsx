import React, { useState, useEffect, useCallback, useRef } from 'react';
import { RotateCcw, Home } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 100;

type Point = { x: number; y: number };

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    // Check if food is on snake
    if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

export default function SnakeGame({ onScoreUpdate }: { onScoreUpdate: (score: number) => void }) {
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  
  const directionRef = useRef(direction);
  const gameLoopRef = useRef<number | null>(null);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDirection({ x: 0, y: -1 });
    directionRef.current = { x: 0, y: -1 };
    setFood(generateFood([{ x: 10, y: 10 }]));
    setGameOver(false);
    setIsPaused(false);
    setScore(0);
    onScoreUpdate(0);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameOver) return;
    
    // Prevent default scrolling for arrow keys
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === ' ') {
      setIsPaused(p => !p);
      return;
    }

    const currentDir = directionRef.current;
    
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (currentDir.y !== 1) directionRef.current = { x: 0, y: -1 };
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (currentDir.y !== -1) directionRef.current = { x: 0, y: 1 };
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (currentDir.x !== 1) directionRef.current = { x: -1, y: 0 };
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (currentDir.x !== -1) directionRef.current = { x: 1, y: 0 };
        break;
    }
  }, [gameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: head.x + directionRef.current.x,
        y: head.y + directionRef.current.y
      };

      // Check wall collision
      if (
        newHead.x < 0 || 
        newHead.x >= GRID_SIZE || 
        newHead.y < 0 || 
        newHead.y >= GRID_SIZE
      ) {
        setGameOver(true);
        return prevSnake;
      }

      // Check self collision
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => {
          const newScore = s + 10;
          onScoreUpdate(newScore);
          return newScore;
        });
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [gameOver, isPaused, food, onScoreUpdate]);

  useEffect(() => {
    const speed = Math.max(30, INITIAL_SPEED - Math.floor(score / 50) * 5);
    gameLoopRef.current = window.setInterval(moveSnake, speed);
    
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [moveSnake, score]);

  return (
    <div className="relative bg-black p-4 jarring-border z-10">
      <div className="text-fuchsia-500 font-digital text-xs mb-2 uppercase animate-pulse">
        {'>'} EXECUTING_SNAKE_PROTOCOL...
      </div>
      <div 
        className="grid bg-black border border-cyan-400"
        style={{ 
          gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          width: 'min(90vw, 500px)',
          height: 'min(90vw, 500px)'
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          
          const snakeIndex = snake.findIndex(s => s.x === x && s.y === y);
          const isSnakeHead = snakeIndex === 0;
          const isSnakeBody = snakeIndex > 0;
          const isFood = food.x === x && food.y === y;

          return (
            <div 
              key={i} 
              className={`
                w-full h-full border-[1px] border-neutral-900
                ${isSnakeHead ? 'bg-cyan-400 z-10' : ''}
                ${isSnakeBody ? 'bg-cyan-700' : ''}
                ${isFood ? 'bg-fuchsia-500 animate-ping' : ''}
              `}
            />
          );
        })}
      </div>

      {/* Overlays */}
      {gameOver && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-20 border-4 border-fuchsia-600">
          <h2 className="text-3xl md:text-4xl font-digital text-fuchsia-500 mb-4 glitch" data-text="FATAL_ERROR">FATAL_ERROR</h2>
          <p className="text-2xl text-cyan-400 mb-8 font-vt323">SECTORS_CORRUPTED: {score}</p>
          <div className="flex gap-6">
            <button 
              onClick={() => window.location.reload()}
              className="p-4 bg-black border-2 border-fuchsia-500 text-fuchsia-500 hover:bg-fuchsia-500 hover:text-black transition-none cursor-pointer group uppercase font-digital text-xs flex items-center gap-2"
              title="Home"
            >
              <Home className="w-5 h-5" /> TERMINATE
            </button>
            <button 
              onClick={resetGame}
              className="p-4 bg-black border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black transition-none cursor-pointer group uppercase font-digital text-xs flex items-center gap-2"
              title="Play Again"
            >
              <RotateCcw className="w-5 h-5" /> REBOOT
            </button>
          </div>
        </div>
      )}

      {isPaused && !gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/90 z-20 border-4 border-cyan-400">
          <h2 className="text-3xl font-digital text-cyan-400 glitch" data-text="THREAD_SUSPENDED">THREAD_SUSPENDED</h2>
        </div>
      )}

      <div className="mt-4 flex justify-between text-fuchsia-500 font-vt323 text-xl uppercase">
        <p>{'>'} INPUT_REQ: WASD</p>
        <p>{'>'} HALT: SPACE</p>
      </div>
    </div>
  );
}
