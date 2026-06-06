import React from 'react';

interface StartScreenProps {
  onStart: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <div className="absolute inset-0 bg-gray-900 flex flex-col items-center justify-center text-white z-10">
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-800 via-gray-900 to-black"></div>
      
      <div className="z-10 flex flex-col items-center">
        <h1 className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-purple-400 to-purple-700 mb-2 uppercase tracking-tighter drop-shadow-lg">
          Witch Flight
        </h1>
        <p className="text-xl text-purple-200 mb-12 tracking-widest uppercase text-center max-w-md">
          Arcane Road Fighter
        </p>

        <div className="bg-black/50 border border-purple-900/50 p-6 rounded-2xl mb-12 backdrop-blur-sm">
          <h2 className="text-purple-300 font-bold mb-4 uppercase tracking-widest text-sm border-b border-purple-900/50 pb-2">Cómo Jugar</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ul className="space-y-3 text-gray-300 text-sm">
              <li className="text-purple-400 font-bold uppercase text-[10px] mb-1">Escritorio</li>
              <li className="flex items-center gap-3">
                <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700 font-mono">WASD / FLECHAS</span> Moverse
              </li>
              <li className="flex items-center gap-3">
                <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700 font-mono">ESPACIO</span> Disparar
              </li>
              <li className="flex items-center gap-3">
                <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700 font-mono">E</span> Ulti
              </li>
            </ul>
            <ul className="space-y-3 text-gray-300 text-sm">
              <li className="text-purple-400 font-bold uppercase text-[10px] mb-1">Móvil</li>
              <li className="flex items-center gap-3">
                <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700 font-mono">TOQUE</span> Arrastrar para mover
              </li>
              <li className="flex items-center gap-3">
                <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700 font-mono">BOTONES</span> Disparar y Ulti
              </li>
            </ul>
          </div>
          <ul className="mt-6 space-y-2 text-xs text-gray-400">
            <li className="text-blue-300">🔵 Recoge Orbes para restaurar Vidas</li>
            <li className="text-green-400">🍲 Recoge Calderos para Munición y Ulti</li>
            <li className="text-red-400">🦇 Esquiva o Dispara a Enemigos. ¡Los troncos son inmunes!</li>
          </ul>
        </div>

        <button 
          onClick={onStart}
          className="px-10 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-full text-xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(147,51,234,0.4)] pointer-events-auto"
        >
          Iniciar Juego
        </button>
      </div>
    </div>
  );
};
