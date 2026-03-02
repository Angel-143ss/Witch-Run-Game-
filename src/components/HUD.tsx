import React from 'react';
import { GameState } from '../game/Game';
import { CONSTANTS } from '../game/Constants';

interface HUDProps {
  state: GameState;
}

export const HUD: React.FC<HUDProps> = ({ state }) => {
  const maxEffectiveSpeed = CONSTANTS.PLAYER_MAX_SPEED + CONSTANTS.BASE_SCROLL_SPEED;
  const speedKmh = Math.floor((state.speed / maxEffectiveSpeed) * 200);

  const progress = Math.min(1, state.score / CONSTANTS.BOSS_SPAWN_SCORE);

  return (
    <div className="absolute top-0 left-0 w-full h-full p-4 pointer-events-none z-10">
      {/* Progress Bar (Left Side) */}
      <div className="absolute left-6 top-1/2 -translate-y-1/2 h-64 w-1 bg-gray-800/50 rounded-full border border-white/10 flex flex-col items-center">
        {/* Boss Icon (Top) */}
        <div className="absolute -top-8 w-8 h-8 flex items-center justify-center">
          <img 
            src="/assets/Murcielago.svg" 
            alt="Boss" 
            className={`w-full h-full transition-transform duration-500 ${state.bossHp > 0 ? 'scale-125 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'opacity-50'}`}
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Progress Line Fill */}
        <div 
          className="absolute bottom-0 w-full bg-purple-500 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"
          style={{ height: `${progress * 100}%` }}
        />

        {/* Witch Icon (Moving) */}
        <div 
          className="absolute w-8 h-8 flex items-center justify-center transition-all duration-300 ease-out"
          style={{ bottom: `calc(${progress * 100}% - 16px)` }}
        >
          <img 
            src="/assets/Bruja.svg" 
            alt="Player" 
            className="w-full h-full drop-shadow-[0_0_5px_rgba(168,85,247,0.8)]"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Start Label (Bottom) */}
        <div className="absolute -bottom-6 text-[10px] font-bold text-white/40 uppercase tracking-tighter">Start</div>
      </div>

      <div className="flex justify-between items-start text-white font-mono drop-shadow-md">
        <div className="flex flex-col gap-2 w-1/3">
          <div className="text-sm font-bold text-blue-300 uppercase tracking-widest">Lives</div>
          <div className="flex gap-1 flex-wrap max-w-[200px]">
            {Array.from({ length: CONSTANTS.LIVES_MAX }).map((_, i) => (
              <div 
                key={i} 
                className={`w-4 h-4 rounded-full border border-gray-700 transition-all duration-300 ${i < state.lives ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)] scale-110' : 'bg-gray-900 opacity-30 scale-90'}`}
              >
                {i < state.lives && (
                  <div className="w-full h-full bg-blue-400/50 rounded-full animate-pulse" />
                )}
              </div>
            ))}
          </div>
          
          <div className="text-sm font-bold text-green-300 uppercase tracking-widest mt-2">Magic Power</div>
          <div className="flex gap-1">
            {Array.from({ length: CONSTANTS.AMMO_MAX }).map((_, i) => (
              <div 
                key={i} 
                className={`h-3 flex-1 rounded-sm border border-gray-700 transition-colors duration-200 ${i < state.ammo ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]' : 'bg-gray-900'}`}
              />
            ))}
          </div>

          <div className="text-sm font-bold text-purple-300 uppercase tracking-widest mt-2 flex justify-between">
            <span>Ultimate</span>
            {state.ultimateMeter >= CONSTANTS.ULTIMATE_MAX && (
              <span className="animate-pulse text-purple-400 text-[10px]">Press E</span>
            )}
          </div>
          <div className="h-3 w-full bg-gray-900 rounded-full overflow-hidden border border-gray-700 relative">
            <div 
              className={`h-full transition-all duration-300 ${state.ultimateMeter >= CONSTANTS.ULTIMATE_MAX ? 'bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.8)]' : 'bg-purple-900/50'}`}
              style={{ width: `${(state.ultimateMeter / CONSTANTS.ULTIMATE_MAX) * 100}%` }}
            />
            {state.isUltimateActive && (
              <div className="absolute inset-0 bg-white/20 animate-pulse" />
            )}
          </div>
        </div>

        <div className="flex flex-col items-center">
          <div className="text-3xl font-black text-yellow-400">{state.score.toLocaleString()}</div>
          <div className="text-xs uppercase tracking-widest opacity-80">Score</div>
        </div>

        <div className="flex flex-col items-end w-1/3">
          <div className="text-2xl font-bold text-emerald-400">{speedKmh} <span className="text-sm">km/h</span></div>
          <div className="text-xs uppercase tracking-widest opacity-80">Speed</div>
        </div>
      </div>

      {/* Boss HP Bar */}
      {state.bossHp > 0 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-96 bg-gray-900/80 p-2 rounded-lg border border-red-900/50 backdrop-blur-sm flex flex-col items-center">
          <span className="text-red-500 font-bold mb-1 uppercase tracking-widest text-sm">Giant Bat</span>
          <div className="w-full h-4 bg-gray-950 rounded-full overflow-hidden border border-gray-800 relative">
            <div 
              className="h-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-300 ease-out"
              style={{ width: `${(state.bossHp / state.bossMaxHp) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
