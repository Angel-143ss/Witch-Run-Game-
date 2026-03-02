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
          <h2 className="text-purple-300 font-bold mb-4 uppercase tracking-widest text-sm border-b border-purple-900/50 pb-2">How to play</h2>
          <ul className="space-y-3 text-gray-300 text-sm">
            <li className="flex items-center gap-3">
              <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700 font-mono">W / ↑</span> Accelerate
            </li>
            <li className="flex items-center gap-3">
              <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700 font-mono">S / ↓</span> Brake
            </li>
            <li className="flex items-center gap-3">
              <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700 font-mono">A D / ← →</span> Steer
            </li>
            <li className="flex items-center gap-3">
              <span className="bg-gray-800 px-2 py-1 rounded border border-gray-700 font-mono">SPACE</span> Shoot Magic
            </li>
            <li className="mt-4 text-blue-300">🔵 Collect Orbs to restore Energy</li>
            <li className="text-green-400">🍲 Collect Cauldrons to restore Magic</li>
            <li className="text-red-400">🦇 Avoid or Shoot Enemies. Logs are immune!</li>
          </ul>
        </div>

        <button 
          onClick={onStart}
          className="px-10 py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold rounded-full text-xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(147,51,234,0.4)] pointer-events-auto"
        >
          Start Game
        </button>
      </div>
    </div>
  );
};
