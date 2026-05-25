/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Heart, 
  Activity, 
  MessageSquare, 
  Calendar, 
  PhoneCall, 
  Leaf, 
  ShieldCheck, 
  Moon, 
  Sun,
  Coffee,
  Sparkles
} from 'lucide-react';
import MoodDashboard from './components/MoodDashboard';
import AnonymousChat from './components/AnonymousChat';
import AppointmentManager from './components/AppointmentManager';
import HotlineResources from './components/HotlineResources';
import { motion, AnimatePresence } from 'motion/react';

type TabType = 'dashboard' | 'chat' | 'appointments' | 'hotline';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [greeting, setGreeting] = useState<string>('您好，給自己留一段沉靜的時光');
  const [hasServerConnection, setHasServerConnection] = useState<boolean>(true);
  const [isCheckingServer, setIsCheckingServer] = useState<boolean>(false);

  // Dynamic Greeting based on time of day
  useEffect(() => {
    const hr = new Date().getHours();
    if (hr >= 5 && hr < 11) {
      setGreeting('早安，願您擁有平靜而充滿能量的晨光');
    } else if (hr >= 11 && hr < 14) {
      setGreeting('午安，在忙碌的工作間歇，別忘了給心靈放個假');
    } else if (hr >= 14 && hr < 18) {
      setGreeting('午後好，累了就靠岸歇一歇，喝杯熱水放空一下');
    } else if (hr >= 18 && hr < 23) {
      setGreeting('晚安，歡迎來到安全的心理諮商避風港，向我們傾訴任何沉重');
    } else {
      setGreeting('深夜了，願這抹柔光能消解您一整天的緊繃與不安');
    }
  }, []);

  // Verify server-side API availability (e.g. key checking)
  useEffect(() => {
    setIsCheckingServer(true);
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'ok') {
          setHasServerConnection(true);
        }
      })
      .catch(err => {
        console.error('Server status check failed:', err);
        setHasServerConnection(false);
      })
      .finally(() => {
        setIsCheckingServer(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-[#fbfcfa] text-stone-800 flex flex-col justify-between font-sans antialiased" id="app-wrapper">
      
      {/* Healing Upper Navigation Brand Area */}
      <header className="bg-white border-b border-stone-100 sticky top-0 z-40 backdrop-blur-md/80">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo brand and metadata info */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-teal-50 text-teal-700 rounded-full flex items-center justify-center border border-teal-100 shadow-3xs animate-pulse">
              <Leaf className="h-5.5 w-5.5 stroke-[1.8]" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-lg text-stone-800 tracking-tight">心怡諮商智慧系統</h1>
                <span className="bg-teal-50 text-teal-800 font-bold font-serif text-[10px] px-1.5 py-0.5 rounded-sm border border-teal-100">
                  AI 情緒分析整合版
                </span>
              </div>
              <p className="text-[10px] text-stone-400 mt-0.5">提供匿名諮詢對話、心靈軌跡分析與專業諮商預約管理</p>
            </div>
          </div>

          {/* Core Navigation Selector buttons */}
          <nav className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0" id="global-tabs-navigation">
            
            <button
              id="nav-tab-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`py-2 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-teal-50 text-teal-900 border border-teal-100/50 shadow-3xs'
                  : 'text-stone-500 hover:text-stone-800 hover:bg-stone-50'
              }`}
            >
              <Activity className="h-4 w-4" />
              心情儀表板
            </button>

            <button
              id="nav-tab-chat"
              onClick={() => setActiveTab('chat')}
              className={`py-2 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-teal-50 text-teal-900 border border-teal-100/50 shadow-3xs'
                  : 'text-stone-500 hover:text-stone-800 hover:bg-stone-50'
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              匿名 AI 諮商伴侶
            </button>

            <button
              id="nav-tab-appointments"
              onClick={() => setActiveTab('appointments')}
              className={`py-2 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                activeTab === 'appointments'
                  ? 'bg-teal-50 text-teal-900 border border-teal-100/50 shadow-3xs'
                  : 'text-stone-500 hover:text-stone-800 hover:bg-stone-50'
              }`}
            >
              <Calendar className="h-4 w-4" />
              專業心理師預約
            </button>

            <button
              id="nav-tab-hotline"
              onClick={() => setActiveTab('hotline')}
              className={`py-2 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                activeTab === 'hotline'
                  ? 'bg-teal-50 text-teal-900 border border-teal-100/50 shadow-3xs'
                  : 'text-stone-500 hover:text-stone-800 hover:bg-stone-50'
              }`}
            >
              <PhoneCall className="h-4 w-4" />
              心靈自助手冊
            </button>

          </nav>

        </div>
      </header>

      {/* Main Container Area with stagger anim */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Soft Wellness Header card */}
        <div className="bg-linear-to-r from-emerald-50 via-[#f7f9f6] to-[#f4f7f3] border border-emerald-100/40 p-5 rounded-2xl flex items-center gap-4 mb-8 text-left shadow-2xs">
          <div className="h-10 w-10 bg-white shadow-2xs rounded-full flex items-center justify-center shrink-0">
            <Coffee className="h-5 w-5 text-teal-600" />
          </div>
          <div>
            <h2 className="font-bold text-stone-800 text-sm sm:text-base flex items-center gap-1.5">
              {greeting}
              <Sparkles className="h-4 w-4 text-emerald-600 animate-pulse" />
            </h2>
            <p className="text-[11px] text-stone-500 mt-1 sm:mt-0">
              心怡系統支援匿名安全諮商機制。每次訴說，都是自我與心靈重建的開端。
            </p>
          </div>
        </div>

        {/* Dynamic content rendering wrapper with exit actions */}
        <div id="active-tab-container">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              {activeTab === 'dashboard' && <MoodDashboard />}
              {activeTab === 'chat' && <AnonymousChat />}
              {activeTab === 'appointments' && <AppointmentManager />}
              {activeTab === 'hotline' && <HotlineResources />}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>

      {/* Polished Cozy Footer */}
      <footer className="bg-white border-t border-stone-100 py-6 mt-12 text-xs text-stone-400">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="text-left space-y-1">
            <p className="font-medium text-stone-500">© 2026 心怡智慧心理健康服務系統</p>
            <p className="text-[10px] text-stone-400">整合最先進 Gemini AI 深度商務情理分析、情緒軌跡圖和預約調適工具</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-teal-600" /> 隱私資料純本機儲存
            </span>
            <span className="text-stone-300">|</span>
            <span>衛服部安心認證守護商標 1925</span>
          </div>

        </div>
      </footer>
      
    </div>
  );
}
