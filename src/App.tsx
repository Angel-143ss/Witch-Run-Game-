/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Game, GameState } from './game/Game';
import { CONSTANTS } from './game/Constants';
import { HUD } from './components/HUD';
import { GameOverScreen } from './components/GameOverScreen';
import { StartScreen } from './components/StartScreen';
import { PauseMenu } from './components/PauseMenu';

type AppState = 'START' | 'PLAYING' | 'GAMEOVER';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  
  const [appState, setAppState] = useState<AppState>('START');
  const [gameState, setGameState] = useState<GameState>({
    lives: CONSTANTS.LIVES_MAX,
    ammo: CONSTANTS.AMMO_MAX,
    speed: 0,
    score: 0,
    distance: 0,
    isGameOver: false,
    isGameWon: false,
    isPaused: false,
    ultimateMeter: 0,
    isUltimateActive: false,
    bossHp: 0,
    bossMaxHp: 20,
  });

  const startGame = () => {
    if (gameRef.current) {
      gameRef.current.stop();
    }
    
    if (canvasRef.current) {
      const game = new Game(canvasRef.current, (state) => {
        setGameState(state);
        if (state.isGameOver) {
          setAppState('GAMEOVER');
        }
      });
      gameRef.current = game;
      game.start();
      setAppState('PLAYING');
    }
  };

  const resumeGame = () => {
    if (gameRef.current) {
      gameRef.current.resume();
    }
  };

  const quitToMenu = () => {
    if (gameRef.current) {
      gameRef.current.stop();
      gameRef.current = null;
    }
    setAppState('START');
  };

  const triggerShoot = () => gameRef.current?.input.triggerShoot();
  const triggerUltimate = () => gameRef.current?.input.triggerUltimate();
  const triggerPause = () => gameRef.current?.input.triggerPause();
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    return () => {
      if (gameRef.current) {
        gameRef.current.stop();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center overflow-hidden font-sans p-2">
      <div 
        className="relative bg-black shadow-2xl overflow-hidden rounded-lg outline outline-1 outline-gray-800 w-full max-w-[800px] aspect-[4/3]"
      >
        <canvas
          ref={canvasRef}
          width={CONSTANTS.CANVAS_WIDTH}
          height={CONSTANTS.CANVAS_HEIGHT}
          className="block w-full h-full object-contain"
        />
        
        {appState === 'START' && <StartScreen onStart={startGame} />}
        {appState === 'PLAYING' && (
          <>
            <HUD 
              state={gameState} 
              onShoot={triggerShoot}
              onUltimate={triggerUltimate}
              onPause={triggerPause}
              onFullscreen={toggleFullscreen}
            />
            {gameState.isPaused && <PauseMenu onResume={resumeGame} onQuit={quitToMenu} />}
          </>
        )}
        {appState === 'GAMEOVER' && <GameOverScreen state={gameState} onRestart={startGame} />}
      </div>
    </div>
  );
}
