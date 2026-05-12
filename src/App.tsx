/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Zap, RotateCcw, AlertTriangle, Cpu, BarChart3, Activity } from "lucide-react";

/**
 * 遊戲狀態定義
 */
type GameState = "idle" | "waiting" | "ready" | "result" | "too_early";

interface Trial {
  id: number;
  time: number | "TOO EARLY";
}

/**
 * 閃電反應王 (Reaction King) - Geometric Balance Edition
 */
export default function App() {
  const [state, setState] = useState<GameState>("idle");
  const [reactionTime, setReactionTime] = useState<number | null>(null);
  const [trials, setTrials] = useState<Trial[]>([]);
  
  // 使用 useRef 來儲存計時器與開始時間
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  // 計算平均值
  const validTrials = trials.filter((t): t is Trial & { time: number } => typeof t.time === "number");
  const averageTime = validTrials.length > 0 
    ? (validTrials.reduce((acc, curr) => acc + curr.time, 0) / validTrials.length).toFixed(1)
    : "0";
  const bestTime = validTrials.length > 0
    ? Math.min(...validTrials.map(t => t.time))
    : "0";

  /**
   * 開始遊戲
   */
  const startGame = useCallback(() => {
    setState("waiting");
    setReactionTime(null);

    const waitTime = Math.floor(Math.random() * 4000) + 1000;

    timerRef.current = setTimeout(() => {
      setState("ready");
      startTimeRef.current = performance.now();
    }, waitTime);
  }, []);

  /**
   * 處理互動
   */
  const handleInteraction = useCallback(() => {
    if (state === "idle" || state === "result" || state === "too_early") {
      startGame();
    } else if (state === "waiting") {
      if (timerRef.current) clearTimeout(timerRef.current);
      setTrials(prev => [{ id: Date.now(), time: "TOO EARLY" }, ...prev].slice(0, 10));
      setState("too_early");
    } else if (state === "ready") {
      const endTime = performance.now();
      const time = Math.floor(endTime - startTimeRef.current);
      setReactionTime(time);
      setTrials(prev => [{ id: Date.now(), time }, ...prev].slice(0, 10));
      setState("result");
    }
  }, [state, startGame]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        handleInteraction();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleInteraction]);

  const getRankMessage = (time: number) => {
    if (time < 150) return "外星人級反應速度";
    if (time < 200) return "頂尖反應速度";
    if (time < 250) return "優於平均水準";
    if (time < 350) return "正常反應速度";
    return "尚有進步空間";
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden selection:bg-emerald-500/30">
      {/* Header Section */}
      <header className="h-20 border-b border-zinc-900 flex items-center justify-between px-10 bg-zinc-950/50 backdrop-blur-md z-10 shrink-0">
        <div className="flex items-center gap-4">
          <div className={`w-3 h-3 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-colors duration-300 ${state === 'ready' ? 'bg-emerald-500' : state === 'waiting' ? 'bg-yellow-500 animate-pulse' : 'bg-zinc-700'}`}></div>
          <h1 className="text-xs font-bold uppercase tracking-[0.3em] text-zinc-400">Neural Speed / Reaction Benchmark</h1>
        </div>
        <div className="flex gap-12">
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 mb-0.5">Session Best</p>
            <p className="text-sm font-mono text-emerald-400">{bestTime}ms</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 mb-0.5">Average</p>
            <p className="text-sm font-mono text-zinc-300">{averageTime}ms</p>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-1 flex w-full relative overflow-hidden">
        {/* Left Info Panel */}
        <aside className="w-64 border-r border-zinc-900 p-8 flex flex-col justify-between hidden md:flex shrink-0">
          <div>
            <h2 className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-6 flex items-center gap-2">
              <Cpu className="w-3 h-3" /> Calibration Data
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-end border-b border-zinc-900 pb-2">
                <span className="text-[11px] text-zinc-500 italic font-light">Hardware Latency</span>
                <span className="text-xs font-mono text-zinc-300">~12ms</span>
              </div>
              <div className="flex justify-between items-end border-b border-zinc-900 pb-2">
                <span className="text-[11px] text-zinc-500 italic font-light">OS Processing</span>
                <span className="text-xs font-mono text-zinc-300">~4ms</span>
              </div>
              <div className="flex justify-between items-end border-b border-zinc-900 pb-2">
                <span className="text-[11px] text-zinc-500 italic font-light">Display Offset</span>
                <span className="text-xs font-mono text-zinc-300">-1.2ms</span>
              </div>
            </div>
          </div>
          
          <div className="bg-zinc-900/30 p-4 rounded border border-zinc-900/50">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Activity className="w-3 h-3" /> Status Machine
            </p>
            <div className="space-y-1.5 font-mono">
              {[
                { s: 'idle', label: 'IDLE' },
                { s: 'waiting', label: 'WAITING' },
                { s: 'ready', label: 'READY' },
                { s: 'too_early', label: 'ERROR' },
                { s: 'result', label: 'RESULT' }
              ].map(item => (
                <div key={item.s} className={`flex items-center gap-2 transition-opacity duration-200 ${state === item.s ? 'opacity-100' : 'opacity-20'}`}>
                  <div className={`w-1 h-1 ${state === item.s ? (item.s === 'too_early' ? 'bg-red-500' : 'bg-emerald-500') : 'bg-zinc-400'}`}></div>
                  <span className={`text-[10px] ${state === item.s ? 'font-bold text-zinc-100' : 'text-zinc-500'}`}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Interaction Zone */}
        <section 
          className="flex-1 flex flex-col items-center justify-center bg-zinc-950 p-6 md:p-12"
          onClick={handleInteraction}
        >
          <div className={`w-full h-full rounded-2xl border transition-all duration-75 flex flex-col items-center justify-center cursor-pointer relative overflow-hidden group
            ${state === 'ready' ? 'bg-emerald-600 border-emerald-400/50 shadow-[0_0_80px_rgba(16,185,129,0.1)]' : 
              state === 'waiting' ? 'bg-blue-600/10 border-blue-500/20' : 
              state === 'too_early' ? 'bg-red-600/10 border-red-500/20' :
              state === 'result' ? 'bg-zinc-900 border-zinc-800' :
              'bg-zinc-900 border-zinc-800 hover:bg-zinc-800/80'}
          `}>
            
            {/* Background elements */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]"></div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={state}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.15 }}
                className="text-center z-10 p-8"
              >
                {state === 'idle' && (
                  <>
                    <Zap className="w-16 h-16 text-emerald-500 mx-auto mb-8 animate-pulse" />
                    <h2 className="text-5xl md:text-7xl font-black tracking-tighter mb-4 text-white uppercase italic">Ready?</h2>
                    <p className="text-xs uppercase tracking-[0.4em] font-medium text-zinc-500 italic">Click anywhere to calibrate</p>
                  </>
                )}

                {state === 'waiting' && (
                  <>
                    <div className="w-16 h-16 border-2 border-dashed border-blue-400 rounded-full mx-auto mb-8 animate-spin-slow opacity-50"></div>
                    <h2 className="text-5xl md:text-7xl font-black tracking-tighter mb-4 text-blue-100 uppercase italic">Wait...</h2>
                    <p className="text-xs uppercase tracking-[0.4em] font-medium text-blue-400 italic">Stay focused</p>
                  </>
                )}

                {state === 'ready' && (
                  <>
                    <h2 className="text-[120px] md:text-[180px] font-black tracking-tighter leading-none mb-4 text-white drop-shadow-2xl italic">NOW!</h2>
                    <p className="text-sm md:text-base uppercase tracking-[0.5em] font-bold text-emerald-100 italic">Click Fast!</p>
                  </>
                )}

                {state === 'too_early' && (
                  <>
                    <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-8" />
                    <h2 className="text-5xl md:text-7xl font-black tracking-tighter mb-4 text-red-100 uppercase italic">Too Fast</h2>
                    <p className="text-xs uppercase tracking-[0.4em] font-medium text-red-400 italic">Wait for the green signal</p>
                  </>
                )}

                {state === 'result' && (
                  <>
                    <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2 font-mono">Neural Response Time</div>
                    <h2 className="text-7xl md:text-[120px] font-black tracking-tighter leading-none mb-6 text-white font-mono italic">{reactionTime}ms</h2>
                    <div className="px-6 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-[0.2em] rounded mb-8 inline-block italic">
                      {getRankMessage(reactionTime || 0)}
                    </div>
                    <div className="flex justify-center">
                      <button className="flex items-center gap-2 px-8 py-3 bg-white text-zinc-950 font-bold uppercase tracking-widest text-[10px] rounded hover:bg-emerald-400 transition-colors">
                        <RotateCcw className="w-4 h-4" /> Retry Trial
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* Right History Panel */}
        <aside className="w-72 border-l border-zinc-900 p-8 flex flex-col hidden lg:flex shrink-0">
          <h2 className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 mb-6 flex items-center gap-2">
            <BarChart3 className="w-3 h-3" /> Recent Trials
          </h2>
          <div className="flex-1 flex flex-col gap-2 overflow-y-auto pr-2 custom-scrollbar">
            {trials.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-800 italic text-[10px] tracking-widest uppercase font-mono">
                No data points
              </div>
            ) : (
              trials.map((trial, index) => (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={trial.id} 
                  className="flex items-center gap-4 py-2.5 border-b border-zinc-900/50"
                >
                  <span className="text-[10px] font-mono text-zinc-700 italic">{(trials.length - index).toString().padStart(2, '0')}</span>
                  <span className="flex-1 h-[0.5px] bg-zinc-900"></span>
                  <span className={`text-[11px] font-mono tracking-tighter ${trial.time === 'TOO EARLY' ? 'text-red-500 font-bold' : 'text-zinc-300'}`}>
                    {trial.time === 'TOO EARLY' ? 'ERR_EARLY' : `${trial.time}ms`}
                  </span>
                </motion.div>
              ))
            )}
          </div>
          
          <div className="mt-8 pt-8 border-t border-zinc-900 flex justify-center">
            <div className="w-32 h-32 relative">
               <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full opacity-40">
                 <circle cx="50" cy="50" r="45" fill="none" stroke="#18181b" strokeWidth="1" />
                 <circle 
                   cx="50" 
                   cy="50" 
                   r="45" 
                   fill="none" 
                   stroke="#10b981" 
                   strokeWidth="1.5" 
                   strokeDasharray="282.7" 
                   strokeDashoffset={282.7 - (validTrials.length / Math.max(trials.length, 1)) * 282.7} 
                   className="transition-all duration-1000"
                 />
               </svg>
               <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <span className="text-[8px] text-zinc-600 uppercase tracking-tighter italic font-mono">Accuracy</span>
                 <span className="text-lg font-bold font-mono tracking-tighter">
                   {trials.length > 0 ? Math.round((validTrials.length / trials.length) * 100) : 0}%
                 </span>
               </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Footer Status Bar */}
      <footer className="h-12 border-t border-zinc-900 px-10 flex items-center justify-between bg-zinc-950 text-[9px] uppercase tracking-[0.3em] text-zinc-700 font-mono shrink-0">
        <div className="flex gap-6">
          <span className="hidden sm:inline italic">Engine: Reaction_Core_v1.4.2_Stable</span>
          <span className="text-zinc-900 hidden sm:inline">|</span>
          <span>Sampling Rate: 1000Hz</span>
        </div>
        <div className="flex gap-4 items-center">
          <span className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_5px_#10b981]"></div>System Optimized</span>
          <span className="text-zinc-900 hidden xs:inline">|</span>
          <span className="text-zinc-700 hidden xs:inline">Latency: Nominal</span>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 1px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #27272a; }
        .animate-spin-slow { animation: spin 4s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
