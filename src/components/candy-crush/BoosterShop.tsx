import React from 'react';
import { Hammer, CircleDot, RefreshCw, ShoppingCart, HelpCircle } from 'lucide-react';

export type BoosterType = 'hammer' | 'colorbomb' | 'moves5';

export interface Booster {
  id: BoosterType;
  name: string;
  description: string;
  cost: number;
  icon: React.ReactNode;
}

interface BoosterShopProps {
  coins: number;
  boostersCount: { [key in BoosterType]: number };
  activeBooster: BoosterType | null;
  onBuyBooster: (boosterId: BoosterType) => void;
  onSelectBooster: (boosterId: BoosterType | null) => void;
}

export const BoosterShop: React.FC<BoosterShopProps> = ({
  coins,
  boostersCount,
  activeBooster,
  onBuyBooster,
  onSelectBooster
}) => {
  const shopItems: Booster[] = [
    {
      id: 'hammer',
      name: "Lollipop Hammer",
      description: "Destroys any selected candy on the grid without consuming a move.",
      cost: 100,
      icon: <Hammer className="w-5 h-5 text-cyan-400" />
    },
    {
      id: 'colorbomb',
      name: "Color Bomb Spawner",
      description: "Spawns a Color Bomb at a random location on the board.",
      cost: 250,
      icon: <CircleDot className="w-5 h-5 text-pink-400" />
    },
    {
      id: 'moves5',
      name: "+5 Extra Moves",
      description: "Adds 5 additional moves to your current level limits instantly.",
      cost: 150,
      icon: <RefreshCw className="w-5 h-5 text-emerald-400 animate-spin" style={{ animationDuration: '6s' }} />
    }
  ];

  return (
    <div className="glass-panel p-5 border border-white/10 rounded-2xl shadow-xl w-full">
      <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-yellow-400" />
          <h2 className="text-sm font-cyber font-black text-white uppercase tracking-wider">
            QUANTUM BOOSTER DEPOT
          </h2>
        </div>

        {/* Coins indicator */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-yellow-500/30 bg-yellow-500/10 text-yellow-400 text-xs font-mono font-bold shadow-[0_0_10px_rgba(234,179,8,0.1)]">
          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-yellow-300 to-amber-500 border border-yellow-200 animate-pulse shadow-md"></span>
          <span>{coins} COINS</span>
        </div>
      </div>

      <div className="space-y-3">
        {shopItems.map((item) => {
          const count = boostersCount[item.id] || 0;
          const isActive = activeBooster === item.id;
          const canBuy = coins >= item.cost;

          return (
            <div
              key={item.id}
              className={`flex flex-col md:flex-row items-start md:items-center justify-between gap-3 p-3 rounded-xl border transition-all duration-200 ${
                isActive
                  ? 'border-cyan-400 bg-cyan-950/20 shadow-[0_0_10px_rgba(34,211,238,0.1)]'
                  : 'border-white/5 bg-white/2 hover:border-white/10'
              }`}
            >
              {/* Left Details */}
              <div className="flex gap-2.5 items-start">
                <div className={`p-2 rounded-lg border flex items-center justify-center bg-[#0d0d1e] ${
                  isActive ? 'border-cyan-500/50' : 'border-white/10'
                }`}>
                  {item.icon}
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white uppercase tracking-wide">
                      {item.name}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-800/50 px-1.5 py-0.5 rounded">
                      STOCK: {count}
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-400 max-w-xs leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Right Action buttons */}
              <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                {/* Buy Button */}
                <button
                  onClick={() => onBuyBooster(item.id)}
                  disabled={!canBuy}
                  className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all select-none w-full md:w-auto ${
                    canBuy
                      ? 'border-yellow-500/40 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500 hover:text-black hover:border-yellow-500'
                      : 'border-white/5 bg-white/1 text-slate-600 cursor-not-allowed'
                  }`}
                >
                  BUY ({item.cost} C)
                </button>

                {/* Use/Select Button */}
                {item.id !== 'moves5' ? (
                  <button
                    onClick={() => onSelectBooster(isActive ? null : item.id)}
                    disabled={count === 0}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all select-none w-full md:w-auto ${
                      isActive
                        ? 'border-red-500/50 bg-red-950/20 text-red-400 hover:bg-red-500 hover:text-white'
                        : count > 0
                        ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500 hover:text-black'
                        : 'border-white/5 bg-white/1 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    {isActive ? 'CANCEL' : 'USE'}
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (count > 0) {
                        onBuyBooster('moves5'); // Activates instantly if we consume stocked moves, wait or buy triggers activation
                      }
                    }}
                    disabled={count === 0}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all select-none w-full md:w-auto ${
                      count > 0
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-black'
                        : 'border-white/5 bg-white/1 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    ACTIVATE
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-1.5 items-center mt-3 text-[9px] text-slate-500 bg-[#06060c] p-2 rounded-lg border border-white/5">
        <HelpCircle className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
        <span>Earn 100+ coins on completing a level! Leftover moves are converted to bonus coins.</span>
      </div>
    </div>
  );
};
