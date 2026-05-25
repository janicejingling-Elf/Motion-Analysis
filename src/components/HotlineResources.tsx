/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Phone, AlertCircle, Heart, Wind, HelpCircle, Check, Info } from 'lucide-react';
import { STATIC_HOTLINES } from '../data';

export default function HotlineResources() {
  const [breatheStage, setBreatheStage] = useState<'吸氣' | '屏息' | '吐氣'>('吸氣');
  const [timerCount, setTimerCount] = useState<number>(4);
  const [isPlayingBreath, setIsPlayingBreath] = useState<boolean>(false);
  const [breathCycles, setBreathCycles] = useState<number>(0);

  // Breathing 4-4-6 timing mechanism
  // 吸氣 4s -> 留氣/屏氣 4s -> 呼氣 6s
  useEffect(() => {
    if (!isPlayingBreath) return;

    const interval = setInterval(() => {
      setTimerCount((prev) => {
        if (prev <= 1) {
          // Switch breathing stage
          if (breatheStage === '吸氣') {
            setBreatheStage('屏息');
            return 4; // hold for 4s
          } else if (breatheStage === '屏息') {
            setBreatheStage('吐氣');
            return 6; // exhale for 6s
          } else {
            setBreatheStage('吸氣');
            setBreathCycles(c => c + 1);
            return 4; // inhale for 4s
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlayingBreath, breatheStage]);

  const handleStartBreathing = () => {
    setIsPlayingBreath(true);
    setBreatheStage('吸氣');
    setTimerCount(4);
    setBreathCycles(0);
  };

  const handleStopBreathing = () => {
    setIsPlayingBreath(false);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-left" id="hotline-resources-root">
      
      {/* Dynamic Mindfulness breathing section */}
      <div className="md:col-span-6 bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs flex flex-col justify-between">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
            <Wind className="h-5 w-5 text-teal-600" />
            4-4-6 正念呼吸引導儀
          </h3>
          <p className="text-xs text-stone-500 leading-relaxed">
            感到不適、緊繃或焦慮高升時，請跟著中央能量圈的縮放調整呼吸。吸氣 4 秒、屏氣 4 秒、慢呼 6 秒。
            連續重複 3 個週期，能迅速活化副交感神經，回復身體安定感。
          </p>
        </div>

        {/* Breathing Circle graphics container */}
        <div className="my-8 py-4 flex flex-col items-center justify-center relative">
          
          <div className="h-48 w-48 relative flex items-center justify-center">
            
            {/* Background pulsating outer ring */}
            {isPlayingBreath && (
              <motion.div
                animate={{
                  scale: breatheStage === '吸氣' ? [1, 1.45] : breatheStage === '屏息' ? 1.45 : [1.45, 1],
                  opacity: breatheStage === '吸氣' ? [0.1, 0.25] : breatheStage === '屏息' ? 0.3 : [0.3, 0.1]
                }}
                transition={{
                  duration: breatheStage === '吸氣' ? 4 : breatheStage === '屏息' ? 4 : 6,
                  ease: 'easeInOut',
                  repeat: 0
                }}
                className="absolute inset-0 bg-teal-500 rounded-full"
              />
            )}

            {/* Core expanding scaling bubble */}
            <motion.div
              animate={{
                scale: isPlayingBreath 
                  ? (breatheStage === '吸氣' ? [1, 1.35] : breatheStage === '屏息' ? 1.35 : [1.35, 1])
                  : 1
              }}
              transition={{
                duration: isPlayingBreath 
                  ? (breatheStage === '吸氣' ? 4 : breatheStage === '屏息' ? 4 : 6)
                  : 1,
                ease: 'easeInOut'
              }}
              className={`h-36 w-36 rounded-full flex flex-col items-center justify-center text-white shadow-lg transition-colors duration-500 z-10 ${
                isPlayingBreath
                  ? (breatheStage === '吸氣' ? 'bg-emerald-600' : breatheStage === '屏息' ? 'bg-amber-600' : 'bg-teal-600')
                  : 'bg-stone-100 hover:bg-stone-200 border-2 border-stone-200'
              }`}
            >
              {isPlayingBreath ? (
                <div className="text-center space-y-1">
                  <span className="text-lg font-bold tracking-widest">{breatheStage}</span>
                  <span className="block font-serif text-3xl font-bold">{timerCount}</span>
                </div>
              ) : (
                <button
                  id="start-breath-btn"
                  onClick={handleStartBreathing}
                  className="w-full h-full flex flex-col items-center justify-center text-stone-600 font-semibold text-sm cursor-pointer"
                >
                  <Wind className="h-8 w-8 text-stone-400 stroke-[1.5] mb-2 animate-pulse" />
                  點擊開啟呼吸引導
                </button>
              )}
            </motion.div>

          </div>

          {isPlayingBreath && (
            <div className="mt-4 text-center space-y-1" id="breath-status-readout">
              <span className="text-xs text-stone-600 font-semibold block">已完成第 <strong className="text-teal-700 font-serif text-sm">{breathCycles}</strong> 次深呼吸調息</span>
              <button
                id="stop-breath-btn"
                onClick={handleStopBreathing}
                className="text-xs font-medium text-rose-500 hover:text-rose-700 underline cursor-pointer"
              >
                結束引導
              </button>
            </div>
          )}
        </div>

        {/* Breathing benefits facts */}
        <div className="bg-stone-50 p-4 rounded-xl border border-stone-200/50 flex items-start gap-2 text-xs text-stone-500">
          <Info className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
          <p>
            經心理學界證實，自主拉長「吐氣時間」可向大腦釋放「安全、可放鬆」的神經訊號，減緩人體壓力荷爾蒙分泌，是克服焦慮感最便捷的天然解藥。
          </p>
        </div>

      </div>

      {/* Public Crisis Hotlines section */}
      <div className="md:col-span-6 bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
            <Phone className="h-5 w-5 text-teal-600" />
            國家免付費安心諮商專線
          </h3>
          <p className="text-xs text-stone-500 mt-1">若您正經歷強烈的孤獨、自傷意念、虐待或任何急迫的身心崩潰危機，請立刻撥打以下專線。我們承諾，守護的大門永遠為您敞開。</p>
        </div>

        <div className="space-y-3" id="hotlines-list">
          {STATIC_HOTLINES.map((h, idx) => (
            <div
              key={idx}
              className="bg-stone-50 hover:bg-stone-100 p-4 rounded-xl border border-stone-200/50 flex justify-between items-center transition-colors"
            >
              <div className="text-left space-y-1">
                <span className="text-xs font-bold text-stone-800 block">{h.name}</span>
                <span className="text-[10px] text-stone-500 block leading-normal">{h.desc}</span>
              </div>
              <a
                id={`call-hotline-${idx}`}
                href={`tel:${h.number}`}
                className="py-2 px-4 bg-teal-50 hover:bg-teal-100 border border-teal-200 text-teal-800 font-serif font-bold text-sm rounded-lg flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" />
                {h.number}
              </a>
            </div>
          ))}
        </div>

        {/* Emergency disclaimer notice */}
        <div className="p-4 bg-rose-50 rounded-xl border border-rose-100 flex items-start gap-2.5 text-xs text-rose-800">
          <AlertCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block mb-0.5">緊急求助指示</span>
            如果您此時面臨迫在眉睫的生命威脅，請不要等待 AI 系統的回應，請即刻尋求衛生福利部安心專線（1925）、撥打 110 或 119 通報緊急救援。
          </div>
        </div>

      </div>

    </div>
  );
}
