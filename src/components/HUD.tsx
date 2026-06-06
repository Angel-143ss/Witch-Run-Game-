import React from 'react';
import { GameState } from '../game/Game';
import { CONSTANTS } from '../game/Constants';
import { Pause, Maximize, Zap, Target } from 'lucide-react';

interface HUDProps {
  state: GameState;
  onShoot: () => void;
  onUltimate: () => void;
  onPause: () => void;
  onFullscreen: () => void;
}

export const HUD: React.FC<HUDProps> = ({ state, onShoot, onUltimate, onPause, onFullscreen }) => {
  const maxEffectiveSpeed = CONSTANTS.PLAYER_MAX_SPEED + CONSTANTS.BASE_SCROLL_SPEED;
  const speedKmh = Math.floor((state.speed / maxEffectiveSpeed) * 200);

  const progress = Math.min(1, state.score / CONSTANTS.BOSS_SPAWN_SCORE);

  return (
    <div className="absolute top-0 left-0 w-full h-full p-4 pointer-events-none z-10 flex flex-col">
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
        <div className="absolute -bottom-6 text-[10px] font-bold text-white/40 uppercase tracking-tighter">Inicio</div>
      </div>

      {/* Top Controls */}
      <div className="flex justify-between items-start text-white font-mono drop-shadow-md">
        <div className="flex flex-col gap-2 w-1/3">
          <div className="text-sm font-bold text-blue-300 uppercase tracking-widest">Vidas</div>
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
          
          <div className="text-sm font-bold text-green-300 uppercase tracking-widest mt-2">Poder Mágico</div>
          <div className="flex gap-1">
            {Array.from({ length: CONSTANTS.AMMO_MAX }).map((_, i) => (
              <div 
                key={i} 
                className={`h-3 flex-1 rounded-sm border border-gray-700 transition-colors duration-200 ${i < state.ammo ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]' : 'bg-gray-900'}`}
              />
            ))}
          </div>

          <div className="text-sm font-bold text-purple-300 uppercase tracking-widest mt-2 flex justify-between">
            <span>Ulti</span>
            {state.ultimateMeter >= CONSTANTS.ULTIMATE_MAX && (
              <span className="animate-pulse text-purple-400 text-[10px]">¡Listo!</span>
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
          <div className="text-xs uppercase tracking-widest opacity-80">Puntos</div>
        </div>

        <div className="flex flex-col items-end w-1/3 gap-4">
          <div className="flex gap-2 pointer-events-auto">
            <button 
              onClick={onPause}
              className="p-2 bg-gray-900/50 border border-white/10 rounded-lg hover:bg-gray-800 transition-colors"
              title="Pausa (Esc)"
            >
              <Pause size={20} className="text-white" />
            </button>
            <button 
              onClick={onFullscreen}
              className="p-2 bg-gray-900/50 border border-white/10 rounded-lg hover:bg-gray-800 transition-colors"
              title="Pantalla Completa"
            >
              <Maximize size={20} className="text-white" />
            </button>
          </div>
          <div className="flex flex-col items-end">
            <div className="text-2xl font-bold text-emerald-400">{speedKmh} <span className="text-sm">km/h</span></div>
            <div className="text-xs uppercase tracking-widest opacity-80">Velocidad</div>
          </div>
        </div>
      </div>

      {/* Mobile Action Buttons (Bottom Right) */}
      <div className="mt-auto flex justify-end gap-4 p-4 pointer-events-auto">
        <button 
          onPointerDown={(e) => { e.preventDefault(); onUltimate(); }}
          className={`w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all active:scale-95 ${state.ultimateMeter >= CONSTANTS.ULTIMATE_MAX ? 'bg-purple-600 border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.6)]' : 'bg-gray-900/50 border-gray-700 opacity-50'}`}
          disabled={state.ultimateMeter < CONSTANTS.ULTIMATE_MAX}
        >
          <Zap size={32} className="text-white" />
        </button>
        <button 
          onPointerDown={(e) => { e.preventDefault(); onShoot(); }}
          className="w-20 h-20 rounded-full bg-green-600 border-4 border-green-400 flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.4)] active:scale-95 active:bg-green-500 transition-all"
        >
          <Target size={40} className="text-white" />
        </button>
      </div>

      {/* Boss HP Bar */}
      {state.bossHp > 0 && (
        <div className="absolute bottom-32 left-1/2 -translate-x-1/2 w-96 bg-gray-900/80 p-2 rounded-lg border border-red-900/50 backdrop-blur-sm flex flex-col items-center">
          <span className="text-red-500 font-bold mb-1 uppercase tracking-widest text-sm">Murciélago Gigante</span>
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
