import React from 'react';
import { GameState } from '../game/Game';

interface GameOverScreenProps {
  state: GameState;
  onRestart: () => void;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({ state, onRestart }) => {
  return (
    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-white z-10">
      <h1 className={`text-6xl font-black mb-4 uppercase tracking-tighter ${state.isGameWon ? 'text-yellow-400' : 'text-red-500'}`}>
        {state.isGameWon ? '¡Victoria!' : 'Fin de la Partida'}
      </h1>
      <div className="text-xl mb-2 text-gray-300">
        {state.isGameWon ? '¡Derrotaste al murciélago gigante!' : 'Tu magia se ha desvanecido...'}
      </div>
      
      <div className="bg-gray-900 border border-gray-700 p-6 rounded-xl mt-8 mb-8 flex flex-col gap-4 min-w-[300px]">
        <div className="flex justify-between">
          <span className="text-gray-400">Puntuación Final:</span>
          <span className="font-bold text-yellow-400">{state.score.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Distancia recorrido:</span>
          <span className="font-bold text-emerald-400">{Math.floor(state.distance / 100)} m</span>
        </div>
      </div>

      <button 
        onClick={onRestart}
        className="px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-full text-xl transition-transform hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(147,51,234,0.5)] pointer-events-auto"
      >
        Volver a Volar
      </button>
    </div>
  );
};
