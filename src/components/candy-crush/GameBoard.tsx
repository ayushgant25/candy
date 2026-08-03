import React, { useState } from 'react';
import type { BoosterType } from './BoosterShop';
import { Hammer } from 'lucide-react';

export interface Candy {
  id: string;
  color: string; // 'red' | 'blue' | 'green' | 'yellow' | 'purple' | 'orange'
  type: 'normal' | 'striped-horizontal' | 'striped-vertical' | 'wrapped' | 'colorbomb';
  isMatched?: boolean;
  isNew?: boolean;
}

interface GameBoardProps {
  grid: (Candy | null)[][];
  jellyGrid: boolean[][];
  chocolateGrid: boolean[][];
  selectedTile: { r: number; c: number } | null;
  activeBooster: BoosterType | null;
  onSwap: (r1: number, c1: number, r2: number, c2: number) => void;
  onSelectTile: (tile: { r: number; c: number } | null) => void;
  onUseBooster: (r: number, c: number, type: BoosterType) => void;
  isAnimating: boolean;
}

// Render gorgeous SVG icons for each candy color & type
export const CandyIcon: React.FC<{ color: string; type: string; className?: string }> = ({
  color,
  type,
  className = "w-full h-full"
}) => {
  if (type === 'colorbomb') {
    return (
      <svg viewBox="0 0 100 100" className={`${className} filter drop-shadow-[0_0_8px_rgba(236,72,153,0.6)]`}>
        <defs>
          <radialGradient id="colorBombGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd700" />
            <stop offset="35%" stopColor="#ff00ff" />
            <stop offset="70%" stopColor="#00ffff" />
            <stop offset="100%" stopColor="#1a0033" />
          </radialGradient>
        </defs>
        {/* Outer spikes */}
        <circle cx="50%" cy="50%" r="42" fill="url(#colorBombGrad)" className="animate-spin" style={{ animationDuration: '10s' }} />
        {/* Core sphere */}
        <circle cx="50%" cy="50%" r="32" fill="#120224" stroke="#ff00ff" strokeWidth="2" />
        {/* Glowing sprinkles */}
        <circle cx="34" cy="38" r="5" fill="#ff0055" />
        <circle cx="66" cy="38" r="5" fill="#00ffcc" />
        <circle cx="50%" cy="26" r="5" fill="#ffff00" />
        <circle cx="50%" cy="74" r="5" fill="#ff00ff" />
        <circle cx="36" cy="62" r="5" fill="#0099ff" />
        <circle cx="64" cy="62" r="5" fill="#ff9900" />
        {/* Center core pulse */}
        <circle cx="50%" cy="50%" r="12" fill="#ffffff" className="animate-ping opacity-75" />
        <circle cx="50%" cy="50%" r="8" fill="#ffffff" />
      </svg>
    );
  }

  // Choose SVG Path / Shapes according to color
  let fillGradient = "";
  let glowColor = "";
  let shape = null;

  switch (color) {
    case 'red': // Ruby Diamond
      fillGradient = "url(#redGrad)";
      glowColor = "rgba(239, 68, 68, 0.6)";
      shape = <polygon points="50,12 85,50 50,88 15,50" />;
      break;
    case 'blue': // Sapphire Hexagon
      fillGradient = "url(#blueGrad)";
      glowColor = "rgba(59, 130, 246, 0.6)";
      shape = <polygon points="50,10 85,30 85,70 50,90 15,70 15,30" />;
      break;
    case 'green': // Emerald Octagon / Clover
      fillGradient = "url(#greenGrad)";
      glowColor = "rgba(34, 197, 94, 0.6)";
      shape = <polygon points="30,10 70,10 90,30 90,70 70,90 30,90 10,70 10,30" />;
      break;
    case 'yellow': // Topaz Star
      fillGradient = "url(#yellowGrad)";
      glowColor = "rgba(234, 179, 8, 0.6)";
      shape = <polygon points="50,8 63,35 92,35 68,54 78,82 50,65 22,82 32,54 8,35 37,35" />;
      break;
    case 'purple': // Amethyst Drop / Triangle
      fillGradient = "url(#purpleGrad)";
      glowColor = "rgba(168, 85, 247, 0.6)";
      shape = <path d="M50,10 C75,45 85,70 75,85 C65,95 35,95 25,85 C15,70 25,45 50,10 Z" />;
      break;
    case 'orange': // Amber Shield
      fillGradient = "url(#orangeGrad)";
      glowColor = "rgba(249, 115, 22, 0.6)";
      shape = <path d="M18,15 L82,15 L82,50 C82,72 50,90 50,90 C50,90 18,72 18,50 Z" />;
      break;
    default:
      fillGradient = "url(#blueGrad)";
      glowColor = "rgba(255,255,255,0.6)";
      shape = <circle cx="50" cy="50" r="35" />;
  }

  // Draw special overlay effects
  let overlay = null;
  if (type === 'striped-horizontal') {
    overlay = (
      <>
        {/* Striped Horizontal Overlay */}
        <line x1="10" y1="50" x2="90" y2="50" stroke="#ffffff" strokeWidth="12" strokeDasharray="10, 5" className="animate-pulse" />
        <line x1="10" y1="50" x2="90" y2="50" stroke="#ffffff" strokeWidth="4" />
      </>
    );
  } else if (type === 'striped-vertical') {
    overlay = (
      <>
        {/* Striped Vertical Overlay */}
        <line x1="50" y1="10" x2="50" y2="90" stroke="#ffffff" strokeWidth="12" strokeDasharray="10, 5" className="animate-pulse" />
        <line x1="50" y1="10" x2="50" y2="90" stroke="#ffffff" strokeWidth="4" />
      </>
    );
  } else if (type === 'wrapped') {
    overlay = (
      <g>
        {/* Glowing border ring for wrapped candy */}
        <circle cx="50" cy="50" r="42" stroke="#ffffff" strokeWidth="4" fill="none" className="animate-ping opacity-50" style={{ animationDuration: '2s' }} />
        <circle cx="50" cy="50" r="38" stroke="#ffffff" strokeWidth="2.5" strokeDasharray="6,4" fill="none" className="animate-spin" style={{ animationDuration: '8s' }} />
      </g>
    );
  }

  return (
    <svg viewBox="0 0 100 100" className={`${className} filter`} style={{ filter: `drop-shadow(0 0 6px ${glowColor})` }}>
      <defs>
        {/* Gradients */}
        <radialGradient id="redGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#ffa0a0" />
          <stop offset="40%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </radialGradient>
        <radialGradient id="blueGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="40%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </radialGradient>
        <radialGradient id="greenGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#bbf7d0" />
          <stop offset="40%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#14532d" />
        </radialGradient>
        <radialGradient id="yellowGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="40%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#713f12" />
        </radialGradient>
        <radialGradient id="purpleGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#f5d0fe" />
          <stop offset="40%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#581c87" />
        </radialGradient>
        <radialGradient id="orangeGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fed7aa" />
          <stop offset="40%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#7c2d12" />
        </radialGradient>
      </defs>

      {/* Main Shape */}
      <g fill={fillGradient}>
        {shape}
      </g>

      {/* Highlight Spec */}
      <ellipse cx="38" cy="30" rx="6" ry="3" fill="#ffffff" opacity="0.6" transform="rotate(-15 38 30)" />

      {/* Special Candies Overlays */}
      {overlay}
    </svg>
  );
};

export const GameBoard: React.FC<GameBoardProps> = ({
  grid,
  jellyGrid,
  chocolateGrid,
  selectedTile,
  activeBooster,
  onSwap,
  onSelectTile,
  onUseBooster,
  isAnimating
}) => {
  const [dragStart, setDragStart] = useState<{ r: number; c: number; x: number; y: number } | null>(null);
  const DRAG_THRESHOLD = 30; // Min px distance to trigger swap

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, r: number, c: number) => {
    if (isAnimating) return;
    if (activeBooster === 'hammer') {
      onUseBooster(r, c, 'hammer');
      return;
    }

    const tile = e.currentTarget;
    tile.setPointerCapture(e.pointerId);
    setDragStart({
      r,
      c,
      x: e.clientX,
      y: e.clientY
    });

    // Handle initial tap selection
    if (!selectedTile) {
      onSelectTile({ r, c });
    } else {
      const isNeighbor =
        (Math.abs(selectedTile.r - r) === 1 && selectedTile.c === c) ||
        (Math.abs(selectedTile.c - c) === 1 && selectedTile.r === r);

      if (isNeighbor) {
        onSwap(selectedTile.r, selectedTile.c, r, c);
        onSelectTile(null);
      } else {
        onSelectTile({ r, c });
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStart || isAnimating) return;

    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (absDx > DRAG_THRESHOLD || absDy > DRAG_THRESHOLD) {
      let targetR = dragStart.r;
      let targetC = dragStart.c;

      if (absDx > absDy) {
        // Horizontal swap
        targetC = dx > 0 ? dragStart.c + 1 : dragStart.c - 1;
      } else {
        // Vertical swap
        targetR = dy > 0 ? dragStart.r + 1 : dragStart.r - 1;
      }

      // Check bounds
      if (targetR >= 0 && targetR < 8 && targetC >= 0 && targetC < 8) {
        onSwap(dragStart.r, dragStart.c, targetR, targetC);
      }

      e.currentTarget.releasePointerCapture(e.pointerId);
      setDragStart(null);
      onSelectTile(null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDragStart(null);
  };

  return (
    <div className="relative select-none touch-none bg-[#050512] rounded-2xl p-4 border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.5)] max-w-[500px] w-full mx-auto aspect-square">
      {/* Inline styles for custom grid animations */}
      <style>{`
        @keyframes tilePop {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.2); filter: brightness(1.8); }
          100% { transform: scale(0); opacity: 0; }
        }
        @keyframes tileSpawn {
          0% { transform: translateY(-50px) scale(0.6); opacity: 0; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        .animate-pop {
          animation: tilePop 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        .animate-spawn {
          animation: tileSpawn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        .grid-tile-transition {
          transition: transform 0.35s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.35s ease;
        }
      `}</style>

      {/* Grid container */}
      <div className="grid grid-cols-8 grid-rows-8 gap-1.5 h-full w-full">
        {grid.map((row, r) =>
          row.map((candy, c) => {
            const hasJelly = jellyGrid[r][c];
            const hasChocolate = chocolateGrid[r][c];
            const isSelected = selectedTile?.r === r && selectedTile?.c === c;

            return (
              <div
                key={`${r}-${c}`}
                className={`relative flex items-center justify-center rounded-lg aspect-square cursor-grab active:cursor-grabbing border ${
                  hasJelly
                    ? 'bg-pink-950/30 border-pink-500/20 shadow-[inset_0_0_12px_rgba(236,72,153,0.25)]'
                    : 'bg-white/2 border-white/5'
                } ${
                  isSelected
                    ? 'border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.6)] z-10 bg-cyan-950/20 scale-[1.04]'
                    : ''
                }`}
                onPointerDown={(e) => handlePointerDown(e, r, c)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
              >
                {/* Jelly Overlay Rendering */}
                {hasJelly && (
                  <div className="absolute inset-0.5 rounded border border-pink-500/30 bg-gradient-to-tr from-pink-500/10 to-transparent pointer-events-none z-0"></div>
                )}

                {/* Chocolate Obstacle Block Rendering */}
                {hasChocolate ? (
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-tr from-amber-900 to-amber-700 border-2 border-amber-600 shadow-[0_0_12px_rgba(217,119,6,0.3)] z-10 flex items-center justify-center animate-pulse">
                    <span className="font-mono text-[9px] font-bold text-amber-100 tracking-wider">GLITCH</span>
                  </div>
                ) : null}

                {/* Candy Tile Rendering */}
                {candy && !hasChocolate && (
                  <div
                    className={`w-[85%] h-[85%] flex items-center justify-center z-10 grid-tile-transition ${
                      candy.isMatched ? 'animate-pop' : candy.isNew ? 'animate-spawn' : ''
                    }`}
                  >
                    <CandyIcon color={candy.color} type={candy.type} />
                  </div>
                )}

                {/* Lollipop hammer hover trigger effect */}
                {activeBooster === 'hammer' && (
                  <div className="absolute inset-0 bg-cyan-500/15 hover:bg-cyan-500/30 flex items-center justify-center border border-cyan-400/40 rounded-lg cursor-crosshair z-20">
                    <Hammer className="w-4 h-4 text-cyan-400 animate-bounce" />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
