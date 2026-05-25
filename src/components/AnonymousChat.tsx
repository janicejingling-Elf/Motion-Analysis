/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  RefreshCw, 
  AlertTriangle, 
  Heart, 
  Gauge, 
  Smile, 
  Frown, 
  ExternalLink,
  Flame,
  Briefcase,
  Users,
  Compass,
  ArrowRight,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import { ChatMessage, EmotionAnalysis } from '../types';
import { motion, AnimatePresence } from 'motion/react';

const PRESETS = [
  { text: '我的伴侶總是不肯與我好好溝通，每次爭吵他都選擇冷戰，讓我感覺既失望又孤單...', icon: Users, label: '親密關係衝突' },
  { text: '工作量實在太大，主管的要求也反覆不定，我每天下班都覺得筋疲力盡，甚至一想到週一就害怕得喘不過氣。', icon: Briefcase, label: '職場焦慮過載' },
  { text: '總覺得大家都在看我、批判我。去人多的地方或跟新朋友說話時，我就會心跳狂飆、全身僵硬。', icon: Compass, label: '社交情緒恐慌' },
  { text: '我最好的貓咪生病離開我了，雖然已經過了一個月，我只要回到家看到空蕩蕩的碗，眼淚還是止不住，心裡空落落的。', icon: Heart, label: '悲傷輔導調適' }
];

export default function AnonymousChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init_1',
      role: 'assistant',
      content: '你好，我是你的 AI 匿名心靈伴侶。不論現在的你有多少疲倦、不安或委屈，這裡都是一個絕對安全且不具名的地方。別擔心，你可以慢慢向我訴說任何盤踞在心頭的事，我會在這裡溫柔地傾聽...',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [inputValue, setInputValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeAnalysis, setActiveAnalysis] = useState<EmotionAnalysis | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to lowest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const chatHistoryForBackend = messages.slice(-6).map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await fetch('/api/anonymous-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: chatHistoryForBackend,
          userMessage: textToSend
        })
      });

      if (!response.ok) {
        throw new Error('伺服器未收到心靈聲波，請稍後重試。');
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: 'msg_ai_' + Date.now(),
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        emotionAnalysis: data.emotionAnalysis
      };

      setMessages(prev => [...prev, assistantMsg]);
      if (data.emotionAnalysis) {
        setActiveAnalysis(data.emotionAnalysis);
      }
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: 'msg_err_' + Date.now(),
        role: 'assistant',
        content: `【系統連線訊號有些微干擾】\n「我的心靈接收器似乎受到了一些細微干擾，但我仍在關心著你。請試著再傳送一次，或者稍微放鬆一下，喝口溫水後再與我訴說。我會一直待在這裡。」\n\n(詳細錯誤原因：${err.message || '網路逾時'})`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (window.confirm('確定要清除所有對話嗎？為保護隱私，清除後本地將不會保存任何對話記錄。')) {
      setMessages([
        {
          id: 'init_reset',
          role: 'assistant',
          content: '對話已重設。我已為你清空心靈畫布。若有新的沉重，隨時都可以向我傾訴。',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setActiveAnalysis(null);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8" id="anonymous-chat-root">
      
      {/* Visual Analytics Side panel */}
      <div className="xl:col-span-4 order-2 xl:order-1 space-y-6">
        
        {/* Dynamic Wave meter */}
        <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-stone-100">
            <Gauge className="h-5 w-5 text-teal-600" />
            <div>
              <h3 className="font-semibold text-stone-800 text-sm">最新發話情感波動儀</h3>
              <p className="text-[10px] text-stone-400">當您完成一次發言，AI 即時剖析話語中的心靈能量與感受分佈</p>
            </div>
          </div>

          {activeAnalysis ? (
            <div className="space-y-4" id="active-waves-container">
              {/* Joy / Peace, sadness etc */}
              <div className="space-y-3">
                
                {/* Joy */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-emerald-600 flex items-center gap-1">喜悅/寬慰 <Smile className="h-3 w-3" /></span>
                    <span className="font-serif font-semibold text-stone-600">{activeAnalysis.joy}%</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${activeAnalysis.joy}%` }} className="bg-emerald-500 h-full rounded-full" />
                  </div>
                </div>

                {/* Sadness */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-indigo-600 flex items-center gap-1">失落/悲傷 <Frown className="h-3 w-3" /></span>
                    <span className="font-serif font-semibold text-stone-600">{activeAnalysis.sadness}%</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${activeAnalysis.sadness}%` }} className="bg-indigo-500 h-full rounded-full" />
                  </div>
                </div>

                {/* Anxiety */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-orange-600">焦慮/恐慌緊繃</span>
                    <span className="font-serif font-semibold text-stone-600">{activeAnalysis.anxiety}%</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${activeAnalysis.anxiety}%` }} className="bg-orange-500 h-full rounded-full" />
                  </div>
                </div>

                {/* Calm */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-teal-600">內在穩定平靜</span>
                    <span className="font-serif font-semibold text-stone-600">{activeAnalysis.calm}%</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${activeAnalysis.calm}%` }} className="bg-teal-500 h-full rounded-full" />
                  </div>
                </div>

                {/* Anger */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-rose-600">防禦憤恨值</span>
                    <span className="font-serif font-semibold text-stone-600">{activeAnalysis.anger}%</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${activeAnalysis.anger}%` }} className="bg-rose-500 h-full rounded-full" />
                  </div>
                </div>

              </div>

              {/* Energy meter */}
              <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-100/50 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-amber-500 fill-amber-500" />
                  <div className="text-left">
                    <span className="text-xs font-semibold text-amber-900 block">心靈剩餘能量</span>
                    <span className="text-[10px] text-stone-400">當前意志與恢復韌性</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xl font-bold text-amber-700">{activeAnalysis.energyLevel}%</span>
                </div>
              </div>

              {/* Cognitive Bias notice */}
              {activeAnalysis.cognitiveDistortion && activeAnalysis.cognitiveDistortion !== '無明顯扭曲' && activeAnalysis.cognitiveDistortion !== '無' && (
                <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 space-y-1.5 text-left">
                  <div className="flex items-center gap-1.5 text-purple-900 font-semibold text-xs">
                    <AlertTriangle className="h-4 w-4 text-purple-600" />
                    <span>核心思考偏誤診斷</span>
                  </div>
                  <p className="text-xs text-purple-950 font-medium leading-relaxed bg-white px-2 py-1.5 rounded-md border border-purple-100">
                    {activeAnalysis.cognitiveDistortion}
                  </p>
                  <p className="text-[10px] text-purple-700 leading-normal">
                    *這是 AI 依據您的敘述字詞判讀出的潛在認知盲點。認知盲點容易加劇情緒痛苦，可以嘗試寫日記打破非黑即白的念頭哦。
                  </p>
                </div>
              )}

              {/* Care suggestions */}
              {activeAnalysis.suggestions && activeAnalysis.suggestions.length > 0 && (
                <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-100 space-y-2 text-left">
                  <span className="text-xs font-semibold text-teal-900 flex items-center gap-1">
                    <Heart className="h-4 w-4 text-teal-600" />
                    當下可執行的心靈解壓指南
                  </span>
                  <ul className="space-y-1.5">
                    {activeAnalysis.suggestions.map((s, i) => (
                      <li key={i} className="text-xs text-stone-600 pl-4 relative before:content-[''] before:absolute before:left-1 before:top-2 before:h-1 before:w-1 before:bg-teal-600 before:rounded-full leading-relaxed">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

            </div>
          ) : (
            <div className="text-center py-10 px-4 text-stone-400 border-2 border-dashed border-stone-200 rounded-xl">
              <Compass className="h-8 w-8 text-stone-300 stroke-[1.5] mx-auto mb-2" />
              <p className="text-xs">等待您開始匿名諮詢訴說...</p>
              <p className="text-[10px] text-stone-400 mt-1">對話將自動解析並實時投射至此面板</p>
            </div>
          )}
        </div>

        {/* Security protection stamp */}
        <div className="bg-stone-50 border border-stone-200/80 p-4 rounded-xl flex items-start gap-2 text-left text-xs text-stone-500">
          <ShieldCheck className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-stone-700 block">安全與匿名保障聲明</span>
            此為匿名陪伴系統，對話均安全不留痕跡。AI 將不會蒐集、關聯您的現實身分資訊。若您發現情緒已經不堪負荷，建議同步使用【預約管理】面板尋求真人諮商心理師協助。
          </div>
        </div>

      </div>

      {/* Primary Messenger Body */}
      <div className="xl:col-span-8 order-1 xl:order-2 bg-white rounded-2xl border border-stone-200/80 shadow-xs flex flex-col h-[600px]" id="chatbox-wrapper">
        
        {/* Chatbox Header */}
        <div className="p-4 border-b border-stone-100 flex justify-between items-center bg-stone-50/50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-teal-600 text-white font-semibold text-sm rounded-full flex items-center justify-center shadow-sm">
              暖光
            </div>
            <div className="text-left">
              <span className="font-medium text-stone-800 block text-sm">匿名心靈伴侶 (Warm Support AI)</span>
              <span className="text-emerald-600 font-medium text-[10px] flex items-center gap-1">
                <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse" />
                溫柔守護、即時聆聽中
              </span>
            </div>
          </div>

          <button
            id="clear-chat-btn"
            onClick={clearChat}
            className="text-xs text-stone-500 hover:text-rose-500 hover:bg-stone-100 py-1.5 px-3 rounded-lg border border-stone-200 cursor-pointer transition-all shrink-0"
          >
            重設心靈畫布
          </button>
        </div>

        {/* Messages list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50/20" id="chat-messages-container">
          
          {/* Welcome Preset Topics triggers */}
          {messages.length === 1 && (
            <div className="space-y-3 pb-2">
              <p className="text-xs text-stone-400 font-medium text-left">💡 選擇一個困擾與我開始聊對話：</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="presets-container">
                {PRESETS.map((p, idx) => (
                  <button
                    id={`preset-${idx}`}
                    key={idx}
                    onClick={() => handleSendMessage(p.text)}
                    className="p-3 bg-white hover:bg-teal-50/30 text-stone-700 hover:text-teal-900 rounded-xl border border-stone-200/80 hover:border-teal-200/80 cursor-pointer shadow-2xs hover:shadow-2xs text-left transition-all duration-200"
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <p.icon className="h-4 w-4 text-teal-600 stroke-[1.8]" />
                      <span className="text-xs font-bold">{p.label}</span>
                    </div>
                    <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
                      {p.text}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Core messages history map */}
          <AnimatePresence initial={false}>
            {messages.map((m) => {
              const isAi = m.role === 'assistant';
              return (
                <motion.div
                  id={`bubble-${m.id}`}
                  key={m.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${isAi ? 'justify-start' : 'justify-end'} text-left`}
                >
                  {isAi && (
                    <div className="h-8 w-8 rounded-full bg-teal-500/10 text-teal-700 font-bold border border-teal-200 flex items-center justify-center shrink-0 text-xs">
                      AI
                    </div>
                  )}

                  <div className="max-w-[85%] space-y-1">
                    <div className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                      isAi 
                        ? 'bg-stone-100 text-stone-800 rounded-tl-none whitespace-pre-wrap' 
                        : 'bg-teal-600 text-white rounded-tr-none'
                    }`}>
                      {m.content}
                    </div>
                    
                    <span className={`block text-[10px] text-stone-400 ${isAi ? 'text-left' : 'text-right'}`}>
                      {m.timestamp}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Thinking overlay */}
          {isLoading && (
            <div className="flex gap-3 justify-start text-left" id="ai-loading-bubble">
              <div className="h-8 w-8 rounded-full bg-teal-500/10 border border-teal-200 flex items-center justify-center shrink-0">
                <Loader2 className="h-4 w-4 text-teal-600 animate-spin" />
              </div>
              <div className="bg-stone-100 px-4 py-3 rounded-2xl rounded-tl-none text-zinc-500 text-xs flex items-center gap-1.5 font-medium shrink-0">
                <span>暖光伴侶聆聽思索中</span>
                <span className="flex gap-0.5">
                  <span className="h-1.5 w-1.5 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="h-1.5 w-1.5 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="h-1.5 w-1.5 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input box form */}
        <div className="p-4 border-t border-stone-100">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputValue);
            }}
            className="flex gap-2"
          >
            <input
              id="chat-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="請與安全伴侶傾訴你此時此刻的痛苦、迷惘或反思..."
              disabled={isLoading}
              className="flex-1 text-sm py-3 px-4 border border-stone-200 bg-stone-50 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-hidden focus:bg-white transition-all disabled:opacity-50"
              maxLength={1000}
            />
            
            <button
              id="send-chat-btn"
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-all shadow-sm"
              title="寄送心靈話語"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          <p className="text-[10px] text-stone-400 mt-1.5 text-left pl-1">
            * 提示：可以使用簡短描述，亦可寫下數百字的长篇告白，AI 均能全面剖析解密。
          </p>
        </div>

      </div>

    </div>
  );
}
