import { useState, useCallback, useEffect, useRef } from "react";
import GameCanvas, { type GameState } from "@/components/app/GameCanvas";
import StartBackground from "@/components/app/StartBackground";
import PanelStars from "@/components/app/PanelStars";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";

export default function Index() {
  const [started, setStarted] = useState(false);
  const [state, setState] = useState<GameState>({
    score: 0,
    level: 1,
    progress: 0,
    missed: 0,
    gameOver: false,
    lives: 3,
    combo: 0,
  });
  const [lastScore, setLastScore] = useState<number | null>(null);
  const [bestScore, setBestScore] = useState<number | null>(null);

  const onUpdate = useCallback((s: GameState) => setState(s), []);

  // load best score from localStorage once
  useEffect(() => {
    try {
      const v = localStorage.getItem("best_score");
      if (v) setBestScore(Number(v));
    } catch (e) {
      // ignore localStorage errors
    }
  }, []);

  useEffect(() => {
    if (state.gameOver) {
      // capture final score and return to start screen
      const finalScore = state.score;
      setLastScore(finalScore);
      setStarted(false);

      setBestScore((prev) => {
        const next = prev == null ? finalScore : Math.max(prev, finalScore);
        try {
          localStorage.setItem("best_score", String(next));
        } catch (e) {
          // ignore localStorage errors
        }
        return next;
      });
    }
  }, [state.gameOver, state.score]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!started && (e.key === "Enter" || e.key === " ")) setStarted(true);
      if (started && e.key === "Escape") setStarted(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started]);

  const livesLeft = state.lives || 3;

  const [justCollected, setJustCollected] = useState(false);
  const prevScoreRef = useRef(state.score);

  // touch input state for mobile controls
  const [touchInput, setTouchInput] = useState({ left: false, right: false, up: false, down: false });
  const setTouch = (dir: keyof typeof touchInput, v: boolean) => setTouchInput(prev => ({ ...prev, [dir]: v }));

  useEffect(() => {
    let t: number | undefined;
    if (state.score > prevScoreRef.current) {
      setJustCollected(true);
      t = window.setTimeout(() => setJustCollected(false), 1200);
    }
    prevScoreRef.current = state.score;
    return () => {
      if (t) clearTimeout(t);
    };
  }, [state.score]);

  return (
    <div className="relative min-h-screen bg-[linear-gradient(180deg,#0a0a0a_0%,#1a1a2e_50%,#16213e_100%)] overflow-hidden">

      <main className="relative w-full h-screen flex items-center justify-center landscape:h-screen portrait:h-screen">
        {!started ? (
          <>
            <StartBackground />
            {/* Clean Start Screen */}
            <div className="absolute inset-0 flex flex-col justify-between items-center py-16" style={{ fontFamily: '"Press Start 2P", monospace' }}>
              {/* Main Title */}
              <div className="text-center flex-1 flex flex-col justify-center">
                <div className="text-4xl md:text-6xl lg:text-8xl text-yellow-400 mb-8 tracking-wider font-bold">
                  <span className="drop-shadow-[0_0_30px_rgba(255,255,0,0.9)] hover:drop-shadow-[0_0_50px_rgba(255,255,0,1)] transition-all duration-500 transform hover:scale-105 inline-block animate-pulse">
                    PRESS START
                  </span>
                </div>
                <div className="text-lg md:text-xl text-gray-300 tracking-widest animate-pulse opacity-80 hover:opacity-100 transition-opacity duration-300">
                  CLICK TO CONTINUE
                </div>
              </div>
              
              {/* Score Display at Bottom */}
              <div className="flex flex-col gap-3 items-center">
                {/* Last Score */}
                <div className="bg-gradient-to-br from-slate-700/95 to-slate-800/95 border-2 border-slate-500 rounded-lg shadow-xl shadow-slate-500/20 backdrop-blur-sm flex flex-col justify-center items-center hover:scale-105 transition-all duration-300" style={{ width: '280px', height: '60px' }}>
                  <div className="text-cyan-400 text-sm font-bold tracking-wider">LAST SCORE</div>
                  <div className="text-white text-lg font-bold">{state.score || (lastScore ?? 0)}</div>
                </div>
                
                {/* Best Score */}
                <div className="best-score-box rounded-lg shadow-xl flex flex-col justify-center items-center hover:scale-105 transition-all duration-300" style={{ width: '280px', height: '60px' }}>
                  <div className="text-yellow-400 text-sm font-bold tracking-wider">BEST SCORE</div>
                  <div className="text-white text-lg font-bold">{bestScore ?? 0}</div>
                </div>
              </div>
              
              {/* Invisible Click Area */}
              <button 
                className="absolute inset-0 w-full h-full bg-transparent cursor-pointer hover:bg-white/5 transition-colors duration-500"
                onClick={() => setStarted(true)}
                aria-label="Start Game"
              />
            </div>
          </>
        ) : (
          <div className="relative w-full h-screen flex items-center justify-center px-6">
            <div className="relative w-full h-[85%] max-w-[1400px]">
              {/* Outside top toolbar */}
              <div className="absolute top-2 left-6 right-6 flex items-center justify-between z-40 pointer-events-auto">
                <div className="flex items-center gap-3">
                  <div className="bg-gradient-to-br from-slate-800/80 to-slate-700/60 border border-slate-600 rounded-lg px-4 py-2 flex flex-col items-center min-w-[110px]">
                    <div className="text-xs text-slate-300 uppercase tracking-wider">SCORE</div>
                    <div className="text-white text-lg font-bold">{state.score}</div>
                  </div>
                  {state.combo > 0 && (
                    <div className="bg-gradient-to-br from-yellow-600/80 to-orange-600/80 border border-yellow-500 rounded-lg px-3 py-1 flex flex-col items-center animate-pulse">
                      <div className="text-xs text-yellow-200 uppercase tracking-wider">COMBO</div>
                      <div className="text-white text-sm font-bold">x{state.combo}</div>
                    </div>
                  )}
                  <div className="bg-gradient-to-br from-blue-600/80 to-purple-600/80 border border-blue-500 rounded-lg px-3 py-1 flex flex-col items-center">
                    <div className="text-xs text-blue-200 uppercase tracking-wider">LEVEL</div>
                    <div className="text-white text-sm font-bold">{state.level}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => setStarted(false)} className="bg-red-600 hover:bg-red-700 text-white rounded-lg px-4 py-2 text-sm font-semibold shadow-md transition-colors duration-200" aria-label="Exit Game">Exit</button>
                  <div className={`flex items-center justify-center rounded-lg px-3 py-2 min-w-[110px] border bg-slate-800/60 border-slate-600`} aria-label="Lives">
                    <div className="flex items-center gap-2">
                      {[0,1,2].map((i)=> (
                        <Heart key={i} className={`w-5 h-5 transition-all duration-300 ${i < livesLeft ? 'text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.8)]' : 'text-slate-600/40'}`} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Centered game frame */}
              <div className="mx-auto w-full h-full rounded-3xl border-4 border-gray-600 overflow-hidden bg-transparent relative">
                <GameCanvas onUpdate={onUpdate} input={touchInput} className="w-full h-full" />

                {/* Enhanced Mobile touch controls with better feedback */}
                <div className="absolute bottom-6 left-6 z-50 pointer-events-auto">
                  <div className="flex flex-col items-center gap-3">
                    <button 
                      aria-label="Up" 
                      onTouchStart={() => setTouch('up', true)} 
                      onTouchEnd={() => setTouch('up', false)} 
                      onMouseDown={() => setTouch('up', true)} 
                      onMouseUp={() => setTouch('up', false)}
                      className="w-16 h-16 rounded-full bg-gradient-to-b from-slate-700/90 to-slate-800/90 border-2 border-slate-500 flex items-center justify-center shadow-xl active:scale-90 transition-all duration-150 hover:border-slate-400 hover:shadow-2xl"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 5l7 9H5l7-9z" fill="#e2e8f0" className="drop-shadow-sm"/>
                      </svg>
                    </button>
                    <button 
                      aria-label="Down" 
                      onTouchStart={() => setTouch('down', true)} 
                      onTouchEnd={() => setTouch('down', false)} 
                      onMouseDown={() => setTouch('down', true)} 
                      onMouseUp={() => setTouch('down', false)}
                      className="w-16 h-16 rounded-full bg-gradient-to-b from-slate-700/90 to-slate-800/90 border-2 border-slate-500 flex items-center justify-center shadow-xl active:scale-90 transition-all duration-150 hover:border-slate-400 hover:shadow-2xl"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 19l-7-9h14l-7 9z" fill="#e2e8f0" className="drop-shadow-sm"/>
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="absolute bottom-6 right-6 z-50 pointer-events-auto">
                  <div className="flex items-center gap-4">
                    <button 
                      aria-label="Left" 
                      onTouchStart={() => setTouch('left', true)} 
                      onTouchEnd={() => setTouch('left', false)} 
                      onMouseDown={() => setTouch('left', true)} 
                      onMouseUp={() => setTouch('left', false)}
                      className="w-16 h-16 rounded-full bg-gradient-to-b from-slate-700/90 to-slate-800/90 border-2 border-slate-500 flex items-center justify-center shadow-xl active:scale-90 transition-all duration-150 hover:border-slate-400 hover:shadow-2xl"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M5 12l7-7v14l-7-7z" fill="#e2e8f0" className="drop-shadow-sm"/>
                      </svg>
                    </button>
                    <button 
                      aria-label="Right" 
                      onTouchStart={() => setTouch('right', true)} 
                      onTouchEnd={() => setTouch('right', false)} 
                      onMouseDown={() => setTouch('right', true)} 
                      onMouseUp={() => setTouch('right', false)}
                      className="w-16 h-16 rounded-full bg-gradient-to-b from-slate-700/90 to-slate-800/90 border-2 border-slate-500 flex items-center justify-center shadow-xl active:scale-90 transition-all duration-150 hover:border-slate-400 hover:shadow-2xl"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19 12l-7 7V5l7 7z" fill="#e2e8f0" className="drop-shadow-sm"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}
      </main>
    </div>
  );
}
