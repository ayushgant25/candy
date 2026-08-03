import React, { useState, useEffect, useRef } from 'react';
import { GameBoard } from './GameBoard';
import type { Candy } from './GameBoard';
import { LevelSelector, LEVELS } from './LevelSelector';
import { BoosterShop } from './BoosterShop';
import type { BoosterType } from './BoosterShop';
import { soundManager } from './SoundManager';
import { Play, Volume2, VolumeX, RotateCcw, ArrowRight, Sparkles, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
}

export const CandyCrushGame: React.FC = () => {
  // Game states
  const [currentLevelId, setCurrentLevelId] = useState<number>(1);
  const [unlockedLevelId, setUnlockedLevelId] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [moves, setMoves] = useState<number>(0);
  const [coins, setCoins] = useState<number>(300); // Start with 300 coins
  const [highScores, setHighScores] = useState<{ [key: number]: number }>({});

  const [grid, setGrid] = useState<(Candy | null)[][]>([]);
  const [jellyGrid, setJellyGrid] = useState<boolean[][]>([]);
  const [chocolateGrid, setChocolateGrid] = useState<boolean[][]>([]);
  const [selectedTile, setSelectedTile] = useState<{ r: number; c: number } | null>(null);
  
  // Booster counts
  const [boostersCount, setBoostersCount] = useState<{ [key in BoosterType]: number }>({
    hammer: 2,
    colorbomb: 1,
    moves5: 1
  });
  const [activeBooster, setActiveBooster] = useState<BoosterType | null>(null);

  // Targets for collect level types
  const [collectTarget, setCollectTarget] = useState<{ [key: string]: number }>({});
  
  const [comboCount, setComboCount] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  
  // Game state dialogues
  const [gameState, setGameState] = useState<'welcome' | 'playing' | 'victory' | 'gameover'>('welcome');
  const [victoryCoinsEarned, setVictoryCoinsEarned] = useState<number>(0);

  // Ref for candy ids to make them unique
  const idCounterRef = useRef<number>(0);

  const colors = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];
  const activeLevel = LEVELS.find((l) => l.id === currentLevelId) || LEVELS[0];

  // Initialize and load saved state from localStorage
  useEffect(() => {
    const savedUnlocked = localStorage.getItem('cc_unlocked_level');
    if (savedUnlocked) setUnlockedLevelId(parseInt(savedUnlocked, 10));

    const savedCoins = localStorage.getItem('cc_coins');
    if (savedCoins) setCoins(parseInt(savedCoins, 10));

    const savedHighScores = localStorage.getItem('cc_highscores');
    if (savedHighScores) setHighScores(JSON.parse(savedHighScores));

    const savedBoosters = localStorage.getItem('cc_boosters');
    if (savedBoosters) setBoostersCount(JSON.parse(savedBoosters));
  }, []);

  const saveGameState = (updatedCoins: number, updatedUnlocked: number, updatedHighscores = highScores, updatedBoosters = boostersCount) => {
    localStorage.setItem('cc_coins', updatedCoins.toString());
    localStorage.setItem('cc_unlocked_level', updatedUnlocked.toString());
    localStorage.setItem('cc_highscores', JSON.stringify(updatedHighscores));
    localStorage.setItem('cc_boosters', JSON.stringify(updatedBoosters));
  };

  // Sound control
  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundManager.setMuted(nextMuted);
  };

  // Start Level
  const startLevel = (levelId = currentLevelId) => {
    const level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    setCurrentLevelId(levelId);
    setScore(0);
    setMoves(level.movesLimit);
    setComboCount(0);
    setGameState('playing');
    setActiveBooster(null);
    setSelectedTile(null);

    // Initialize Targets
    if (level.type === 'collect' && level.targets) {
      setCollectTarget({ ...level.targets });
    } else {
      setCollectTarget({});
    }

    // Initialize jelly and chocolate grids
    const jellies = level.jellyGrid
      ? level.jellyGrid.map(row => [...row])
      : Array(8).fill(null).map(() => Array(8).fill(false));
    
    const chocolates = level.chocolateGrid
      ? level.chocolateGrid.map(row => [...row])
      : Array(8).fill(null).map(() => Array(8).fill(false));

    setJellyGrid(jellies);
    setChocolateGrid(chocolates);

    // Generate match-free board
    let tempGrid = createRandomGrid(chocolates);
    while (hasMatches(tempGrid)) {
      tempGrid = createRandomGrid(chocolates);
    }
    setGrid(tempGrid);
  };

  const createRandomGrid = (chocolates: boolean[][]): (Candy | null)[][] => {
    const newGrid: (Candy | null)[][] = [];
    for (let r = 0; r < 8; r++) {
      const row: (Candy | null)[] = [];
      for (let c = 0; c < 8; c++) {
        if (chocolates[r][c]) {
          row.push(null); // Obstacles contain no candy
        } else {
          row.push({
            id: `candy-${idCounterRef.current++}`,
            color: colors[Math.floor(Math.random() * colors.length)],
            type: 'normal'
          });
        }
      }
      newGrid.push(row);
    }
    return newGrid;
  };

  // Add float-up floating texts
  const addFloatingText = (text: string) => {
    const id = Math.random().toString();
    const newText = {
      id,
      text,
      x: 30 + Math.random() * 40, // percentage x positioning
      y: 40 + Math.random() * 20  // percentage y positioning
    };
    setFloatingTexts((prev) => [...prev, newText]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((t) => t.id !== id));
    }, 1800);
  };

  // Simple scan for match detection without editing board
  const hasMatches = (board: (Candy | null)[][]): boolean => {
    // Horizontal
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 6; c++) {
        const c1 = board[r][c];
        const c2 = board[r][c + 1];
        const c3 = board[r][c + 2];
        if (c1 && c2 && c3 && c1.color === c2.color && c2.color === c3.color) return true;
      }
    }
    // Vertical
    for (let c = 0; c < 8; c++) {
      for (let r = 0; r < 6; r++) {
        const c1 = board[r][c];
        const c2 = board[r + 1][c];
        const c3 = board[r + 2][c];
        if (c1 && c2 && c3 && c1.color === c2.color && c2.color === c3.color) return true;
      }
    }
    return false;
  };

  // Buy Booster
  const handleBuyBooster = (type: BoosterType) => {
    const items: { [key in BoosterType]: number } = { hammer: 100, colorbomb: 250, moves5: 150 };
    const cost = items[type];

    if (coins >= cost) {
      const nextCoins = coins - cost;
      setCoins(nextCoins);
      
      if (type === 'moves5') {
        // Instant activation
        setMoves((prev) => prev + 5);
        addFloatingText("+5 MOVES CONNECTED!");
        soundManager.playSpecial();
      } else {
        setBoostersCount((prev) => {
          const updated = { ...prev, [type]: prev[type] + 1 };
          saveGameState(nextCoins, unlockedLevelId, highScores, updated);
          return updated;
        });
      }
    }
  };

  // Select booster (Lollipop hammer etc.)
  const handleSelectBooster = (type: BoosterType | null) => {
    setActiveBooster(type);
  };

  // Use Lollipop Hammer Booster
  const handleUseBooster = (r: number, c: number, type: BoosterType) => {
    if (type === 'hammer' && boostersCount.hammer > 0) {
      setBoostersCount((prev) => {
        const updated = { ...prev, hammer: prev.hammer - 1 };
        saveGameState(coins, unlockedLevelId, highScores, updated);
        return updated;
      });
      setActiveBooster(null);

      // Trigger destruction
      soundManager.playCandyExplode();
      const updatedGrid = grid.map(row => [...row]);
      
      // Explode candy if special, else set to null
      const candy = updatedGrid[r][c];
      if (candy) {
        const explodedSet = new Set<string>();
        chainExplosion(r, c, updatedGrid, explodedSet);
        
        // Remove exploded candies
        explodedSet.forEach((coordStr) => {
          const [er, ec] = coordStr.split(',').map(Number);
          updatedGrid[er][ec] = null;
          // Clear jellies
          if (jellyGrid[er][ec]) {
            setJellyGrid((prev) => {
              const u = prev.map(row => [...row]);
              u[er][ec] = false;
              return u;
            });
          }
        });
      }

      // Also directly smash chocolate if clicking directly on it
      if (chocolateGrid[r][c]) {
        setChocolateGrid((prev) => {
          const u = prev.map(row => [...row]);
          u[r][c] = false;
          return u;
        });
      }

      setGrid(updatedGrid);
      setIsAnimating(true);
      setTimeout(() => {
        processRefillAndCascade(updatedGrid, 1);
      }, 400);
    }
  };

  // Handle candy swaps
  const handleSwap = (r1: number, c1: number, r2: number, c2: number) => {
    if (isAnimating || gameState !== 'playing') return;

    const candy1 = grid[r1][c1];
    const candy2 = grid[r2][c2];

    if (!candy1 || !candy2) return;

    setIsAnimating(true);
    soundManager.playSwap();

    // Perform Swap
    const nextGrid = grid.map(row => [...row]);
    nextGrid[r1][c1] = candy2;
    nextGrid[r2][c2] = candy1;
    setGrid(nextGrid);

    setTimeout(() => {
      // Check for Color Bomb activations
      if (candy1.type === 'colorbomb' || candy2.type === 'colorbomb') {
        processColorBombSwap(r1, c1, r2, c2, nextGrid);
        return;
      }

      // Standard Match Check
      const matches = findMatches(nextGrid);
      if (matches.length > 0) {
        setMoves((prev) => prev - 1);
        setComboCount(1);
        eliminateMatches(matches, nextGrid, r2, c2); // Put special candy at the moved spot
      } else {
        // Revert swap
        soundManager.playDefeat();
        const revertedGrid = nextGrid.map(row => [...row]);
        revertedGrid[r1][c1] = candy1;
        revertedGrid[r2][c2] = candy2;
        setGrid(revertedGrid);
        setIsAnimating(false);
      }
    }, 350);
  };

  // Process a Color Bomb swap
  const processColorBombSwap = (
    r1: number,
    c1: number,
    r2: number,
    c2: number,
    currentGrid: (Candy | null)[][]
  ) => {
    const candy1 = grid[r1][c1]!;
    const candy2 = grid[r2][c2]!;

    const targetColor = candy1.type === 'colorbomb' ? candy2.color : candy1.color;
    const isDoubleColorBomb = candy1.type === 'colorbomb' && candy2.type === 'colorbomb';

    const explodedSet = new Set<string>();

    if (isDoubleColorBomb) {
      // Clear entire board!
      addFloatingText("SUPREME GLITCH WAVE!");
      soundManager.playSpecial();
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (currentGrid[r][c]) {
            explodedSet.add(`${r},${c}`);
          }
        }
      }
    } else {
      // Clear all of target color
      addFloatingText("QUANTUM DEVIATION!");
      soundManager.playSpecial();
      
      // Add the color bomb itself
      explodedSet.add(`${r1},${c1}`);
      explodedSet.add(`${r2},${c2}`);

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const candy = currentGrid[r][c];
          if (candy && candy.color === targetColor) {
            chainExplosion(r, c, currentGrid, explodedSet);
          }
        }
      }
    }

    setMoves((prev) => prev - 1);

    // Apply removal
    const nextGrid = currentGrid.map(row => [...row]);
    let points = 0;
    const colorCounts: { [key: string]: number } = {};

    explodedSet.forEach((coordStr) => {
      const [er, ec] = coordStr.split(',').map(Number);
      const candy = nextGrid[er][ec];
      if (candy) {
        colorCounts[candy.color] = (colorCounts[candy.color] || 0) + 1;
        points += 60;
        nextGrid[er][ec] = { ...candy, isMatched: true }; // Trigger pop animation
      }
    });

    setScore((prev) => prev + points);
    handleCollectTargets(colorCounts);
    handleJellyAndChocolateClears(explodedSet);

    setGrid(nextGrid);

    setTimeout(() => {
      // Set cells to null
      explodedSet.forEach((coordStr) => {
        const [er, ec] = coordStr.split(',').map(Number);
        nextGrid[er][ec] = null;
      });
      setGrid(nextGrid);
      processRefillAndCascade(nextGrid, 1);
    }, 350);
  };

  // Find all matches on board
  const findMatches = (board: (Candy | null)[][]): { r: number; c: number }[][] => {
    const horizontalMatches: { r: number; c: number }[][] = [];
    const verticalMatches: { r: number; c: number }[][] = [];

    // Horizontal runs
    for (let r = 0; r < 8; r++) {
      let matchRun: { r: number; c: number }[] = [];
      for (let c = 0; c < 8; c++) {
        const candy = board[r][c];
        if (candy) {
          if (matchRun.length === 0 || board[matchRun[0].r][matchRun[0].c]?.color === candy.color) {
            matchRun.push({ r, c });
          } else {
            if (matchRun.length >= 3) {
              horizontalMatches.push(matchRun);
            }
            matchRun = [{ r, c }];
          }
        } else {
          if (matchRun.length >= 3) {
            horizontalMatches.push(matchRun);
          }
          matchRun = [];
        }
      }
      if (matchRun.length >= 3) {
        horizontalMatches.push(matchRun);
      }
    }

    // Vertical runs
    for (let c = 0; c < 8; c++) {
      let matchRun: { r: number; c: number }[] = [];
      for (let r = 0; r < 8; r++) {
        const candy = board[r][c];
        if (candy) {
          if (matchRun.length === 0 || board[matchRun[0].r][matchRun[0].c]?.color === candy.color) {
            matchRun.push({ r, c });
          } else {
            if (matchRun.length >= 3) {
              verticalMatches.push(matchRun);
            }
            matchRun = [{ r, c }];
          }
        } else {
          if (matchRun.length >= 3) {
            verticalMatches.push(matchRun);
          }
          matchRun = [];
        }
      }
      if (matchRun.length >= 3) {
        verticalMatches.push(matchRun);
      }
    }

    // Combine them to find intersections (L/T shapes) and unique lists
    // We group coordinates that belong to the same logical match block
    const allGroups: { r: number; c: number }[][] = [];
    
    // Convert to flat lists for simple tracking
    const processedH = new Set<string>();
    const processedV = new Set<string>();

    // First merge horizontal and vertical matches that share candies (T/L shape)
    horizontalMatches.forEach((hRun) => {
      let merged = false;
      const hStr = hRun.map(co => `${co.r},${co.c}`);

      for (let i = 0; i < verticalMatches.length; i++) {
        const vRun = verticalMatches[i];
        const intersects = vRun.some(co => hStr.includes(`${co.r},${co.c}`));
        if (intersects) {
          // Merge them!
          const combined = [...hRun];
          vRun.forEach((vCo) => {
            if (!combined.some(c => c.r === vCo.r && c.c === vCo.c)) {
              combined.push(vCo);
            }
          });
          allGroups.push(combined);
          vRun.forEach(co => processedV.add(`${co.r},${co.c}`));
          merged = true;
        }
      }

      if (!merged) {
        allGroups.push(hRun);
      }
      hRun.forEach(co => processedH.add(`${co.r},${co.c}`));
    });

    // Add remaining vertical matches
    verticalMatches.forEach((vRun) => {
      const firstStr = `${vRun[0].r},${vRun[0].c}`;
      if (!processedV.has(firstStr)) {
        allGroups.push(vRun);
      }
    });

    return allGroups;
  };

  // Chain explosions from special candies
  const chainExplosion = (
    r: number,
    c: number,
    board: (Candy | null)[][],
    explodedSet: Set<string>
  ) => {
    const coordKey = `${r},${c}`;
    if (explodedSet.has(coordKey)) return;

    const candy = board[r][c];
    if (!candy) return;

    explodedSet.add(coordKey);

    if (candy.type === 'striped-horizontal') {
      // Clear row
      for (let col = 0; col < 8; col++) {
        if (board[r][col] && col !== c) {
          chainExplosion(r, col, board, explodedSet);
        }
      }
    } else if (candy.type === 'striped-vertical') {
      // Clear column
      for (let row = 0; row < 8; row++) {
        if (board[row][c] && row !== r) {
          chainExplosion(row, c, board, explodedSet);
        }
      }
    } else if (candy.type === 'wrapped') {
      // Clear 3x3 surrounding
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc]) {
            if (nr !== r || nc !== c) {
              chainExplosion(nr, nc, board, explodedSet);
            }
          }
        }
      }
    }
  };

  // Eliminate matched groups and spawn special candies if applicable
  const eliminateMatches = (
    matchGroups: { r: number; c: number }[][],
    currentGrid: (Candy | null)[][],
    swapOriginR: number,
    swapOriginC: number
  ) => {
    const nextGrid = currentGrid.map(row => [...row]);
    const explodedSet = new Set<string>();

    // We decide what special candy to spawn and where
    const specialSpawns: { r: number; c: number; candy: Candy }[] = [];

    matchGroups.forEach((group) => {
      // Compute counts
      const len = group.length;
      if (len === 0) return;

      const baseColor = currentGrid[group[0].r][group[0].c]?.color || 'red';

      // Scan horizontal vs vertical components of the match group
      const rows = group.map(co => co.r);
      const cols = group.map(co => co.c);
      const uniqueRows = Array.from(new Set(rows));
      const uniqueCols = Array.from(new Set(cols));

      // Determine where the special candy should appear (ideally swap origin)
      let spawnCo = group.find(co => co.r === swapOriginR && co.c === swapOriginC);
      if (!spawnCo) spawnCo = group[0]; // fallback

      // Determine match type
      if (len >= 5 && uniqueRows.length > 1 && uniqueCols.length > 1) {
        // T or L shaped match (Wrapped)
        specialSpawns.push({
          r: spawnCo.r,
          c: spawnCo.c,
          candy: {
            id: `special-${idCounterRef.current++}`,
            color: baseColor,
            type: 'wrapped'
          }
        });
      } else if (len >= 5) {
        // 5 in a row/col line (Color Bomb)
        specialSpawns.push({
          r: spawnCo.r,
          c: spawnCo.c,
          candy: {
            id: `special-${idCounterRef.current++}`,
            color: 'multicolor', // indicator color
            type: 'colorbomb'
          }
        });
      } else if (len === 4) {
        // 4 in a line (Striped)
        const isHorizontal = uniqueRows.length === 1;
        specialSpawns.push({
          r: spawnCo.r,
          c: spawnCo.c,
          candy: {
            id: `special-${idCounterRef.current++}`,
            color: baseColor,
            type: isHorizontal ? 'striped-vertical' : 'striped-horizontal' // triggers perpendicular direction of matches
          }
        });
      }

      // Add all candies in the group to the chain reaction set
      group.forEach((co) => {
        chainExplosion(co.r, co.c, currentGrid, explodedSet);
      });
    });

    // Award scores and mark candies as matched
    let matchPoints = 0;
    const colorCounts: { [key: string]: number } = {};

    explodedSet.forEach((coordStr) => {
      const [r, c] = coordStr.split(',').map(Number);
      const candy = nextGrid[r][c];
      if (candy) {
        colorCounts[candy.color] = (colorCounts[candy.color] || 0) + 1;
        
        let multiplier = 50;
        if (candy.type !== 'normal') multiplier = 100;
        matchPoints += multiplier * comboCount;

        nextGrid[r][c] = { ...candy, isMatched: true }; // trigger scale down
      }
    });

    setScore((prev) => prev + matchPoints);
    handleCollectTargets(colorCounts);
    handleJellyAndChocolateClears(explodedSet);

    soundManager.playMatch();
    if (explodedSet.size > 6) {
      soundManager.playCandyExplode();
    }

    setGrid(nextGrid);

    // Apply combos floating text feedback
    if (comboCount === 2) addFloatingText("SWEET!");
    else if (comboCount === 3) addFloatingText("DELICIOUS!");
    else if (comboCount === 4) addFloatingText("DIVINE!");
    else if (comboCount > 4) addFloatingText("UNBELIEVABLE!");

    setTimeout(() => {
      // Clear cells
      explodedSet.forEach((coordStr) => {
        const [r, c] = coordStr.split(',').map(Number);
        nextGrid[r][c] = null;
      });

      // Place special spawns (overwrite nulls)
      specialSpawns.forEach((spawn) => {
        nextGrid[spawn.r][spawn.c] = spawn.candy;
      });

      setGrid(nextGrid);
      processRefillAndCascade(nextGrid, comboCount + 1);
    }, 350);
  };

  const handleCollectTargets = (counts: { [key: string]: number }) => {
    if (activeLevel.type !== 'collect') return;
    setCollectTarget((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((color) => {
        if (counts[color]) {
          updated[color] = Math.max(0, updated[color] - counts[color]);
        }
      });
      return updated;
    });
  };

  const handleJellyAndChocolateClears = (explodedSet: Set<string>) => {
    // Clear Jelly
    setJellyGrid((prev) => {
      const u = prev.map(row => [...row]);
      explodedSet.forEach((coordStr) => {
        const [r, c] = coordStr.split(',').map(Number);
        if (u[r][c]) {
          u[r][c] = false;
        }
      });
      return u;
    });

    // Clear Chocolate (if match is adjacent to chocolate block)
    setChocolateGrid((prev) => {
      const u = prev.map(row => [...row]);
      let clearedAny = false;

      explodedSet.forEach((coordStr) => {
        const [mr, mc] = coordStr.split(',').map(Number);
        
        // Check adjacent directions
        const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        directions.forEach(([dr, dc]) => {
          const nr = mr + dr;
          const nc = mc + dc;
          if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && u[nr][nc]) {
            u[nr][nc] = false;
            clearedAny = true;
          }
        });
      });

      if (clearedAny) {
        soundManager.playCandyExplode();
      }

      return u;
    });
  };

  // Refill empty board blocks and check for recursive combo matches
  const processRefillAndCascade = (board: (Candy | null)[][], nextCombo: number) => {
    const nextGrid = board.map(row => [...row]);
    
    // For each column, slide down candies and fill top
    for (let c = 0; c < 8; c++) {
      let writeRow = 7;
      for (let r = 7; r >= 0; r--) {
        // If there is chocolate block, skip slide through this coordinate
        if (chocolateGrid[r][c]) {
          writeRow = r - 1; // reset write above chocolate
          continue;
        }

        if (nextGrid[r][c] !== null) {
          const candy = nextGrid[r][c]!;
          nextGrid[r][c] = null;
          nextGrid[writeRow][c] = { ...candy, isNew: false };
          
          // Move write index up to next slot
          do {
            writeRow--;
          } while (writeRow >= 0 && chocolateGrid[writeRow][c]);
        }
      }

      // Fill remaining spots above writeRow with new random candies
      for (let r = writeRow; r >= 0; r--) {
        if (!chocolateGrid[r][c]) {
          nextGrid[r][c] = {
            id: `candy-${idCounterRef.current++}`,
            color: colors[Math.floor(Math.random() * colors.length)],
            type: 'normal',
            isNew: true
          };
        }
      }
    }

    setGrid(nextGrid);
    soundManager.playCascade(nextCombo);

    setTimeout(() => {
      // Clear new indicators
      const clearedNewGrid = nextGrid.map(row =>
        row.map(c => (c ? { ...c, isNew: false } : null))
      );
      setGrid(clearedNewGrid);

      // Scan for new matches
      const newMatches = findMatches(clearedNewGrid);
      if (newMatches.length > 0) {
        setComboCount(nextCombo);
        eliminateMatches(newMatches, clearedNewGrid, -1, -1);
      } else {
        // Cascade finished. Check victory and defeat states
        setIsAnimating(false);
        setComboCount(0);
        checkGameStatus();
      }
    }, 400);
  };

  // Evaluate Level Goals
  const checkGameStatus = () => {
    // Check if targets met
    let isVictory = false;

    if (activeLevel.type === 'score') {
      isVictory = score >= activeLevel.targetScore;
    } else if (activeLevel.type === 'jelly') {
      isVictory = jellyGrid.every(row => row.every(cell => !cell));
    } else if (activeLevel.type === 'collect') {
      isVictory = Object.values(collectTarget).every(t => t === 0);
    } else if (activeLevel.type === 'chocolate') {
      isVictory = chocolateGrid.every(row => row.every(cell => !cell));
    } else if (activeLevel.type === 'mega') {
      const allJelliesCleared = jellyGrid.every(row => row.every(cell => !cell));
      const allChocolatesCleared = chocolateGrid.every(row => row.every(cell => !cell));
      isVictory = allJelliesCleared && allChocolatesCleared;
    }

    if (isVictory) {
      triggerVictory();
    } else if (moves <= 0) {
      // If we ran out of moves but player has extra moves booster stocked, offer it, else game over
      if (boostersCount.moves5 > 0) {
        // Auto-consume to save the run
        setBoostersCount((prev) => ({ ...prev, moves5: prev.moves5 - 1 }));
        setMoves(5);
        addFloatingText("RESCUE BOOST: +5 MOVES!");
        soundManager.playSpecial();
      } else {
        triggerDefeat();
      }
    }
  };

  const triggerVictory = () => {
    // Reward coins
    const baseReward = 150;
    const movesBonus = moves * 20; // 20 coins per left move
    const totalCoinsEarned = baseReward + movesBonus;

    const nextCoins = coins + totalCoinsEarned;
    const nextUnlocked = Math.max(unlockedLevelId, currentLevelId + 1);
    
    // Highscores
    const scoreMap = { ...highScores };
    scoreMap[currentLevelId] = Math.max(scoreMap[currentLevelId] || 0, score);

    setCoins(nextCoins);
    setUnlockedLevelId(nextUnlocked);
    setHighScores(scoreMap);
    setVictoryCoinsEarned(totalCoinsEarned);
    setGameState('victory');
    
    saveGameState(nextCoins, nextUnlocked, scoreMap);

    // Burst confetti!
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 }
    });
    soundManager.playVictory();
  };

  const triggerDefeat = () => {
    setGameState('gameover');
    soundManager.playDefeat();
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col items-center py-6 px-4 md:px-8 relative overflow-x-hidden">
      {/* Decorative cyber grid backdrop */}
      <div className="absolute inset-0 bg-[#070715] -z-20"></div>
      <div className="absolute inset-0 bg-radial-gradient from-purple-950/20 via-transparent to-transparent -z-10 pointer-events-none"></div>

      {/* Floating texts */}
      <div className="absolute inset-0 pointer-events-none z-50">
        {floatingTexts.map((ft) => (
          <div
            key={ft.id}
            className="absolute font-cyber font-black text-xl md:text-3xl text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-400 uppercase tracking-widest animate-bounce"
            style={{
              left: `${ft.x}%`,
              top: `${ft.y}%`,
              animationDuration: '1.2s',
              textShadow: '0 0 15px rgba(236,72,153,0.5)'
            }}
          >
            {ft.text}
          </div>
        ))}
      </div>

      {/* Header Panel */}
      <header className="max-w-6xl w-full flex flex-col md:flex-row items-center justify-between gap-4 mb-6 glass-panel p-4 border border-white/10 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/25">
            <span className="font-cyber font-black text-white text-base">αC</span>
          </div>
          <div>
            <h1 className="font-cyber font-black tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-300 text-lg uppercase leading-none">
              NEON CANDY CRUSH
            </h1>
            <span className="text-[9px] text-slate-500 font-mono tracking-widest mt-0.5 leading-none block">
              QUANTUM MATCH MATRIX
            </span>
          </div>
        </div>

        {/* Level Objective Panel */}
        <div className="flex items-center gap-3 bg-black/40 px-4 py-2 rounded-xl border border-white/5 text-center md:text-left">
          <div className="hidden md:flex w-8 h-8 rounded-lg bg-purple-950/40 border border-purple-500/30 items-center justify-center">
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <span className="text-[9px] font-mono text-purple-400 font-bold block uppercase tracking-wider">
              ACTIVE MISSION OBJECTIVE:
            </span>
            <span className="text-xs font-semibold text-slate-200">
              {activeLevel.objectiveText}
            </span>
          </div>
        </div>

        {/* Global Control buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleMute}
            className="p-2 rounded-lg bg-white/2 hover:bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all"
            title={isMuted ? "Unmute Sound" : "Mute Sound"}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => startLevel()}
            className="p-2 rounded-lg bg-white/2 hover:bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all"
            title="Restart Level"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Game Screen */}
      {gameState === 'welcome' ? (
        <div className="max-w-xl w-full text-center glass-panel p-8 border border-white/10 rounded-3xl shadow-2xl space-y-6 my-auto">
          <div className="relative inline-flex items-center justify-center">
            <div className="absolute inset-0 w-24 h-24 rounded-full bg-cyan-500/25 blur-xl animate-pulse"></div>
            <Award className="w-16 h-16 text-cyan-400 relative z-10" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-cyber font-black tracking-wide text-white uppercase">
              GRID SYNC ESTABLISHED
            </h2>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              Match holographic cyber-gems, trigger atomic cascaded reactions, and accumulate neon currency to clear grids.
            </p>
          </div>

          <div className="border border-white/5 bg-black/40 rounded-2xl p-4 text-left max-w-sm mx-auto space-y-2.5">
            <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-widest border-b border-white/5 pb-1">Special Candy Blueprints</h3>
            <div className="text-[10px] space-y-1 text-slate-300">
              <div>🧬 <b>Match 4 in a line:</b> Spawns laser Striped Candy (clears rows/cols)</div>
              <div>⚡ <b>Match T or L shape:</b> Spawns explosion Wrapped Candy (clears 3x3 twice)</div>
              <div>🌌 <b>Match 5 in a line:</b> Spawns a Quantum Color Bomb (clears all of selected color)</div>
            </div>
          </div>

          <button
            onClick={() => startLevel(1)}
            className="w-full max-w-xs mx-auto py-3 bg-gradient-to-r from-cyan-400 to-purple-600 hover:from-cyan-500 hover:to-purple-700 text-white rounded-xl font-cyber font-black tracking-widest text-sm shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 group transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            <span>INITIALIZE MATRIX</span>
            <Play className="w-4 h-4 fill-white group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      ) : (
        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left panel - Stats & Targets */}
          <div className="lg:col-span-3 space-y-5">
            {/* Mission Stats Card */}
            <div className="glass-panel p-5 border border-white/10 rounded-2xl shadow-xl space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Moves Remaining</span>
                <span className="text-2xl font-mono font-bold text-white tracking-tight">{moves}</span>
              </div>

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-mono">
                  <span className="text-slate-400">SCORE: {score}</span>
                  <span className="text-cyan-400">TARGET: {activeLevel.targetScore}</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-900 overflow-hidden border border-white/5 relative">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (score / activeLevel.targetScore) * 100)}%` }}
                  ></div>
                </div>
              </div>

              {/* Targets for non-score levels */}
              {activeLevel.type === 'collect' && (
                <div className="border-t border-white/5 pt-3 space-y-2">
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">COLLECT TARGETS</span>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(collectTarget).map(([color, remaining]) => (
                      <div key={color} className="flex items-center gap-2 bg-black/40 border border-white/5 rounded-lg px-2.5 py-1.5 justify-between">
                        <span className={`w-3.5 h-3.5 rounded-full bg-${color === 'red' ? 'red-500' : 'blue-500'} shadow-md`}></span>
                        <span className="text-xs font-mono font-bold text-slate-200">{remaining}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeLevel.type === 'jelly' && (
                <div className="border-t border-white/5 pt-3 flex justify-between items-center">
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">JELLY TILES REMAINING</span>
                  <span className="text-xs font-mono font-bold text-pink-400">
                    {jellyGrid.flat().filter(Boolean).length}
                  </span>
                </div>
              )}

              {activeLevel.type === 'chocolate' && (
                <div className="border-t border-white/5 pt-3 flex justify-between items-center">
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">CHOCOLATES REMAINING</span>
                  <span className="text-xs font-mono font-bold text-amber-500">
                    {chocolateGrid.flat().filter(Boolean).length}
                  </span>
                </div>
              )}

              {activeLevel.type === 'mega' && (
                <div className="border-t border-white/5 pt-3 space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500 uppercase text-[9px]">JELLIES:</span>
                    <span className="text-pink-400 font-bold">{jellyGrid.flat().filter(Boolean).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 uppercase text-[9px]">CHOCOLATES:</span>
                    <span className="text-amber-500 font-bold">{chocolateGrid.flat().filter(Boolean).length}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Booster Shop panel */}
            <BoosterShop
              coins={coins}
              boostersCount={boostersCount}
              activeBooster={activeBooster}
              onBuyBooster={handleBuyBooster}
              onSelectBooster={handleSelectBooster}
            />
          </div>

          {/* Center panel - The board */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center">
            {/* Floating indicator for active booster */}
            {activeBooster && (
              <div className="mb-3 px-4 py-1.5 rounded-full border border-cyan-400/50 bg-cyan-950/20 text-cyan-400 text-xs font-mono font-bold animate-pulse shadow-md shadow-cyan-500/10">
                ACTIVE BOOSTER: Use Lollipop Hammer on any tile
              </div>
            )}

            <GameBoard
              grid={grid}
              jellyGrid={jellyGrid}
              chocolateGrid={chocolateGrid}
              selectedTile={selectedTile}
              activeBooster={activeBooster}
              onSwap={handleSwap}
              onSelectTile={setSelectedTile}
              onUseBooster={handleUseBooster}
              isAnimating={isAnimating}
            />
          </div>

          {/* Right panel - Level Selector */}
          <div className="lg:col-span-3">
            <LevelSelector
              currentLevelId={currentLevelId}
              unlockedLevelId={unlockedLevelId}
              onSelectLevel={startLevel}
              highScores={highScores}
            />
          </div>
        </div>
      )}

      {/* Dialog Overlay Modal */}
      {gameState === 'victory' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="max-w-sm w-full text-center border border-cyan-500/40 bg-[#0a0a1f] p-8 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.3)] space-y-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 to-purple-600"></div>
            
            <div className="relative inline-flex items-center justify-center">
              <div className="absolute inset-0 w-20 h-20 rounded-full bg-cyan-500/30 blur-lg animate-ping"></div>
              <Sparkles className="w-16 h-16 text-yellow-400 relative z-10" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-cyber font-black tracking-widest text-white uppercase">
                LEVEL CLEARED!
              </h2>
              <span className="text-[10px] font-mono text-cyan-400 font-bold block uppercase tracking-wider">
                NEURAL OVERFLOW STABILIZED
              </span>
            </div>

            <div className="border border-white/5 bg-black/40 rounded-2xl p-4 space-y-2">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>FINAL SCORE:</span>
                <span className="text-white font-bold">{score} pts</span>
              </div>
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>MOVES REMAINING:</span>
                <span className="text-white font-bold">{moves}</span>
              </div>
              <div className="flex justify-between text-xs font-mono text-slate-400 border-t border-white/5 pt-2 mt-2">
                <span>COINS AWARDED:</span>
                <span className="text-yellow-400 font-bold">+{victoryCoinsEarned} C</span>
              </div>
            </div>

            <button
              onClick={() => {
                const nextId = currentLevelId + 1;
                if (LEVELS.find((l) => l.id === nextId)) {
                  startLevel(nextId);
                } else {
                  startLevel(1); // fallback loop
                }
              }}
              className="w-full py-3 bg-gradient-to-r from-cyan-400 to-purple-600 hover:from-cyan-500 hover:to-purple-700 text-white rounded-xl font-cyber font-black tracking-widest text-xs shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 group transition-all duration-300 transform hover:scale-105 active:scale-95"
            >
              <span>NEXT MISSION</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      )}

      {gameState === 'gameover' && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="max-w-sm w-full text-center border border-red-500/40 bg-[#1f0a0a] p-8 rounded-3xl shadow-[0_0_50px_rgba(239,68,68,0.3)] space-y-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-pink-600"></div>

            <div className="relative inline-flex items-center justify-center">
              <div className="absolute inset-0 w-20 h-20 rounded-full bg-red-500/30 blur-lg animate-ping"></div>
              <span className="text-5xl text-red-500 font-bold">⚠️</span>
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-cyber font-black tracking-widest text-white uppercase">
                MISSION FAILED
              </h2>
              <span className="text-[10px] font-mono text-red-400 font-bold block uppercase tracking-wider">
                MOVES INSUFFICIENT
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              We could not stabilize the network. Purchase extra moves from the shop or retry the calibration sequences.
            </p>

            <div className="flex flex-col gap-2">
              {/* Buy extra moves helper */}
              <button
                onClick={() => handleBuyBooster('moves5')}
                disabled={coins < 150}
                className={`w-full py-3 rounded-xl font-cyber font-black tracking-widest text-xs border flex items-center justify-center gap-2 transition-all ${
                  coins >= 150
                    ? 'border-yellow-500/40 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500 hover:text-black'
                    : 'border-white/5 bg-white/1 text-slate-600 cursor-not-allowed'
                }`}
              >
                <span>BUY +5 MOVES (150 C)</span>
              </button>

              <button
                onClick={() => startLevel()}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-cyber font-black tracking-widest text-xs shadow-lg shadow-red-500/25 flex items-center justify-center gap-2 group transition-all duration-300 transform hover:scale-105 active:scale-95"
              >
                <span>RETRY CALIBRATION</span>
                <RotateCcw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
