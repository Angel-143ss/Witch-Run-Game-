import React from 'react';

interface PauseMenuProps {
  onResume: () => void;
  onQuit: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({ onResume, onQuit }) => {
  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white z-50">
      <div className="bg-gray-900/90 border-2 border-purple-500/50 p-10 rounded-3xl shadow-[0_0_50px_rgba(168,85,247,0.3)] flex flex-col items-center max-w-sm w-full">
        <h2 className="text-5xl font-black mb-8 tracking-tighter uppercase italic text-purple-400">Pausado</h2>
        
        <div className="flex flex-col gap-4 w-full">
          <button 
            onClick={onResume}
            className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xl transition-all hover:scale-105 active:scale-95 shadow-lg flex items-center justify-center gap-3"
          >
            <span className="text-sm opacity-70 bg-black/20 px-2 py-1 rounded">ESPACIO</span>
            Reanudar
          </button>
          
          <button 
            onClick={onQuit}
            className="w-full py-4 bg-gray-800 hover:bg-red-900/50 text-gray-300 hover:text-white font-bold rounded-xl text-xl transition-all border border-gray-700 hover:border-red-500/50"
          >
            Menú Principal
          </button>
        </div>
        
        <p className="mt-8 text-xs text-gray-500 uppercase tracking-widest font-mono">Presiona ESC para pausar/reanudar</p>
      </div>
    </div>
  );
};
