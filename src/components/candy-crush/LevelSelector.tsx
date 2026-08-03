import React from 'react';
import { Shield, Award, Play, CheckCircle2 } from 'lucide-react';

export interface Level {
  id: number;
  name: string;
  targetScore: number;
  movesLimit: number;
  objectiveText: string;
  type: 'score' | 'jelly' | 'collect' | 'chocolate' | 'mega';
  targets?: { [key: string]: number }; // For collect levels (e.g. { red: 25, blue: 25 })
  jellyGrid?: boolean[][]; // Which cells start with jelly
  chocolateGrid?: boolean[][]; // Which cells start with chocolate
}

export const LEVELS: Level[] = [
  {
    id: 1,
    name: "Neon Dream",
    targetScore: 1000,
    movesLimit: 25,
    objectiveText: "Reach 1,000 points to calibrate the cyber core!",
    type: 'score'
  },
  {
    id: 2,
    name: "Jelly Jammer",
    targetScore: 1500,
    movesLimit: 28,
    objectiveText: "Clear all 16 central Jelly tiles from the grid!",
    type: 'jelly',
    jellyGrid: (() => {
      const grid = Array(8).fill(null).map(() => Array(8).fill(false));
      // Mark center 4x4 as jelly
      for (let r = 2; r < 6; r++) {
        for (let c = 2; c < 6; c++) {
          grid[r][c] = true;
        }
      }
      return grid;
    })()
  },
  {
    id: 3,
    name: "Color Matrix Harvest",
    targetScore: 2000,
    movesLimit: 25,
    objectiveText: "Collect 25 Red (Ruby) and 25 Blue (Sapphire) candies!",
    type: 'collect',
    targets: { 'red': 25, 'blue': 25 }
  },
  {
    id: 4,
    name: "Chocolate Glitch",
    targetScore: 2500,
    movesLimit: 24,
    objectiveText: "Destroy all 8 Glitch-Chocolate blocks at the corners!",
    type: 'chocolate',
    chocolateGrid: (() => {
      const grid = Array(8).fill(null).map(() => Array(8).fill(false));
      // Corners
      grid[0][0] = true; grid[0][1] = true; grid[1][0] = true;
      grid[0][7] = true; grid[0][6] = true; grid[1][7] = true;
      grid[7][0] = true; grid[7][7] = true;
      return grid;
    })()
  },
  {
    id: 5,
    name: "Quantum Cataclysm",
    targetScore: 4000,
    movesLimit: 20,
    objectiveText: "Clear all Chocolate Blocks AND Jellies under strict limits!",
    type: 'mega',
    jellyGrid: (() => {
      const grid = Array(8).fill(null).map(() => Array(8).fill(false));
      for (let r = 1; r < 7; r++) {
        grid[r][1] = true;
        grid[r][6] = true;
      }
      return grid;
    })(),
    chocolateGrid: (() => {
      const grid = Array(8).fill(null).map(() => Array(8).fill(false));
      grid[0][3] = true;
      grid[0][4] = true;
      grid[7][3] = true;
      grid[7][4] = true;
      return grid;
    })()
  }
];

interface LevelSelectorProps {
  currentLevelId: number;
  unlockedLevelId: number;
  onSelectLevel: (levelId: number) => void;
  highScores: { [key: number]: number };
}

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  currentLevelId,
  unlockedLevelId,
  onSelectLevel,
  highScores
}) => {
  return (
    <div className="glass-panel p-6 border border-white/10 rounded-2xl shadow-xl w-full">
      <div className="flex items-center gap-2 mb-6">
        <Award className="w-6 h-6 text-purple-400 animate-pulse" />
        <h2 className="text-xl font-cyber font-black text-white uppercase tracking-wider">
          SELECT OPERATIVE LEVEL
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {LEVELS.map((level) => {
          const isUnlocked = level.id <= unlockedLevelId;
          const isActive = level.id === currentLevelId;
          const highScore = highScores[level.id] || 0;

          // Theme color depending on type
          let badgeColor = 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400';
          if (level.type === 'jelly') badgeColor = 'bg-pink-500/10 border-pink-500/30 text-pink-400';
          if (level.type === 'collect') badgeColor = 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400';
          if (level.type === 'chocolate') badgeColor = 'bg-amber-500/10 border-amber-500/30 text-amber-400';
          if (level.type === 'mega') badgeColor = 'bg-purple-500/10 border-purple-500/30 text-purple-400';

          return (
            <div
              key={level.id}
              className={`relative overflow-hidden rounded-xl border p-4 transition-all duration-300 ${
                isUnlocked
                  ? 'cursor-pointer hover:-translate-y-1 bg-white/2'
                  : 'opacity-50 cursor-not-allowed bg-black/40'
              } ${
                isActive
                  ? 'border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)] bg-cyan-950/10'
                  : 'border-white/10'
              }`}
              onClick={() => isUnlocked && onSelectLevel(level.id)}
            >
              {/* Decorative top strip */}
              <div
                className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
                  isActive
                    ? 'from-cyan-400 to-purple-500'
                    : isUnlocked
                    ? 'from-white/10 to-white/20'
                    : 'from-slate-700 to-slate-800'
                }`}
              ></div>

              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-slate-400">
                  L{level.id}
                </span>
                {isUnlocked ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Shield className="w-4 h-4 text-slate-500" />
                )}
              </div>

              <h3 className="font-cyber font-black text-sm text-white uppercase tracking-wide truncate mb-1">
                {level.name}
              </h3>

              <div className="mb-2">
                <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${badgeColor}`}>
                  {level.type}
                </span>
              </div>

              <p className="text-[10px] text-slate-400 line-clamp-3 mb-4 h-9">
                {level.objectiveText}
              </p>

              <div className="border-t border-white/5 pt-3 mt-auto space-y-1">
                <div className="flex justify-between text-[9px] font-mono text-slate-500">
                  <span>TARGET:</span>
                  <span className="text-slate-300 font-bold">{level.targetScore} pts</span>
                </div>
                <div className="flex justify-between text-[9px] font-mono text-slate-500">
                  <span>MOVES:</span>
                  <span className="text-slate-300 font-bold">{level.movesLimit}</span>
                </div>
                <div className="flex justify-between text-[9px] font-mono text-slate-500">
                  <span>HI-SCORE:</span>
                  <span className="text-cyan-400 font-bold">{highScore}</span>
                </div>
              </div>

              {isActive && (
                <div className="absolute bottom-2 right-2 flex items-center justify-center w-5 h-5 rounded-full bg-cyan-400 text-black shadow-lg animate-bounce">
                  <Play className="w-2.5 h-2.5 fill-black" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
