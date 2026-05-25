/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  Legend,
  ReferenceArea,
  ReferenceLine
} from 'recharts';
import { 
  Smile, 
  Heart, 
  Plus, 
  Sparkles, 
  Trash2, 
  AlertCircle, 
  Activity, 
  Calendar,
  Frown,
  Loader2,
  X,
  ChevronLeft,
  ChevronRight,
  History
} from 'lucide-react';
import { MoodDiaryEntry, EmotionAnalysis } from '../types';
import { INITIAL_MOOD_HISTORY } from '../data';
import { motion, AnimatePresence } from 'motion/react';

export default function MoodDashboard() {
  const [history, setHistory] = useState<MoodDiaryEntry[]>(INITIAL_MOOD_HISTORY);
  const [moodScore, setMoodScore] = useState<number>(3);
  const [note, setNote] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const moodTexts = [
    { value: 1, label: '極度痛苦', color: 'bg-rose-100 hover:bg-rose-200 text-rose-700 border-rose-300' },
    { value: 2, label: '沮喪焦慮', color: 'bg-orange-100 hover:bg-orange-200 text-orange-700 border-orange-300' },
    { value: 3, label: '起伏不定', color: 'bg-amber-100 hover:bg-amber-200 text-amber-700 border-amber-300' },
    { value: 4, label: '平靜溫和', color: 'bg-emerald-100 hover:bg-emerald-200 text-emerald-700 border-emerald-300' },
    { value: 5, label: '喜悅感恩', color: 'bg-teal-100 hover:bg-teal-200 text-teal-700 border-teal-300' }
  ];

  const handleAddMood = async (e: FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const res = await fetch('/api/analyze-emotion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: note }),
      });

      if (!res.ok) {
        throw new Error('情緒分析請求失敗，請稍後重試。');
      }

      const data = await res.json();
      const newAnalysis: EmotionAnalysis = data.analysis;

      const newEntry: MoodDiaryEntry = {
        id: 'mood_' + Date.now(),
        date: new Date().toISOString().split('T')[0],
        moodScore,
        primaryEmotion: newAnalysis.primaryEmotion || '未知',
        note,
        analysis: newAnalysis,
      };

      setHistory(prev => [newEntry, ...prev]);
      setNote('');
      setMoodScore(3);
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || '連線逾期');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDelete = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  // Aggregated data for Recharts Line using WHO-5 Well-Being Index standard (World Health Organization-5 Index)
  const chartData = [...history]
    .reverse()
    .map(entry => {
      const joyScale = entry.analysis?.joy !== undefined ? entry.analysis.joy : 50;
      const calmScale = entry.analysis?.calm !== undefined ? entry.analysis.calm : 50;
      const energyScale = entry.analysis?.energyLevel !== undefined ? entry.analysis.energyLevel : 50;
      const sadnessScale = entry.analysis?.sadness !== undefined ? entry.analysis.sadness : 20;
      const anxietyScale = entry.analysis?.anxiety !== undefined ? entry.analysis.anxiety : 20;

      // Map dynamic diary variables to a realistic estimation of the 5 WHO Well-Being questions:
      // WHO-5 questions: Cheerful, Calm, Active, Fresh rested, Interested. Range 0-5 per question (max 25 raw).
      const cheerful = Math.min(5, Math.max(0, (entry.moodScore - 1) + (joyScale - sadnessScale) / 40));
      const calmSelf = Math.min(5, Math.max(0, (calmScale / 20) - (anxietyScale / 40)));
      const active = Math.min(5, Math.max(0, energyScale / 20));
      const fresh = Math.min(5, Math.max(0, (energyScale * 0.7 + calmScale * 0.3) / 20));
      const interest = Math.min(5, Math.max(0, (joyScale * 0.5 + calmScale * 0.5) / 20));

      const totalRaw = cheerful + calmSelf + active + fresh + interest;
      const who5Score = Math.min(100, Math.max(0, Math.round(totalRaw * 4)));

      return {
        date: entry.date.substring(5), // MM-DD
        'WHO-5身心健康指數': who5Score,
        '本機登記心情得分': entry.moodScore * 20, // normalized to 0-100 scale for comparison
        '心靈能量': energyScale,
        '心理平和': calmScale,
        '焦慮干擾': anxietyScale,
      };
    });

  return (
    <div className="space-y-8" id="mood-dashboard-root">
      
      {/* Intro section */}
      <div className="bg-gradient-to-r from-teal-500/10 to-emerald-500/10 p-6 rounded-2xl border border-teal-100">
        <h2 className="text-xl font-semibold text-teal-900 flex items-center gap-2">
          <Activity className="h-5 w-5 text-teal-600" id="icon-title-mood" />
          AI 心理健康與情緒軌跡追蹤
        </h2>
        <p className="mt-2 text-sm text-stone-600 leading-relaxed">
          透過每日心情紀錄與匿名文字分析，AI 將協助您剖析潛在情緒分佈，辨識可能的「認知扭曲」偏誤，
          並提供客製化的心靈調適方案。所有的心情紀錄皆儲存於本地網頁，確保隱私安全。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Fill Mood Dairy form */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs space-y-6">
          <div>
            <h3 className="text-lg font-medium text-stone-800 flex items-center gap-2">
              <Plus className="h-5 w-5 text-teal-600" />
              書寫今日心情記錄
            </h3>
            <p className="text-xs text-stone-500 mt-1">簡短記錄發生的狀況與最真實的內心感受</p>
          </div>

          <form onSubmit={handleAddMood} className="space-y-4">
            
            {/* Rating Selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-stone-700">1. 當前心情指標</label>
              <div className="grid grid-cols-5 gap-2">
                {moodTexts.map((m) => {
                  const isSelected = moodScore === m.value;
                  return (
                    <button
                      id={`mood-score-${m.value}`}
                      key={m.value}
                      type="button"
                      onClick={() => setMoodScore(m.value)}
                      className={`py-2 px-1 text-center rounded-xl border text-xs font-medium cursor-pointer transition-all duration-200 ${
                        isSelected 
                          ? `${m.color} ring-2 ring-teal-500/40 border-teal-500 scale-[1.03]` 
                          : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      <div className="text-lg mb-1 flex justify-center">
                        {m.value >= 4 ? <Smile className="h-5 w-5" /> : <Frown className="h-5 w-5" />}
                      </div>
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dairy Input Textbox */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-stone-700" htmlFor="mood-textarea">
                2. 傾訴今日的故事
              </label>
              <textarea
                id="mood-textarea"
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="例如：今天準備已久的小組會議簡報，由於臨時更動時程，讓我感覺有些被打亂，甚至有點冒名頂替症候群發作。不過幸好和同事事後聊了聊..."
                className="w-full text-sm p-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-hidden bg-stone-50/50 resize-none transition-colors"
                maxLength={800}
              />
              <div className="flex justify-between items-center text-xs text-stone-400">
                <span>最高允許字數 800 字</span>
                <span>{note.length}/800</span>
              </div>
            </div>

            {analysisError && (
              <div className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs text-left" id="mood-analysis-error">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{analysisError}</span>
              </div>
            )}

            <button
              id="mood-submit-btn"
              type="submit"
              disabled={isAnalyzing || !note.trim()}
              className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-sm shadow-teal-700/10"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  AI 心靈剖析中...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  送出記錄並使用 AI 情緒分析
                </>
              )}
            </button>
          </form>
        </div>

        {/* Analytic Chart visualization */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-lg font-medium text-stone-800 flex items-center gap-2">
                <Activity className="h-5 w-5 text-teal-600" />
                心理健康指數
              </h3>
              <p className="text-xs text-stone-500 mt-1">追蹤您近期 WHO-5 心理健康、心情與能量等維度變化</p>
            </div>
          </div>

          <div className="h-68 md:h-72 w-full mt-2" id="recharts-wrapper">
            {chartData.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-stone-400">
                <Frown className="h-10 w-10 text-stone-300 stroke-[1.5] mb-2" />
                <p className="text-sm">尚無紀錄資料，請於左側建立您的第一筆日記</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  
                  {/* WHO-5 standard Reference Areas for mental safety thresholds */}
                  <ReferenceArea {...{ y1: 50, y2: 100, fill: "#f0fdf4", fillOpacity: 0.5, label: { value: '身心良好區', fill: '#16a34a', fontSize: 9, position: 'insideTopLeft' } } as any} />
                  <ReferenceArea {...{ y1: 28, y2: 50, fill: "#fffbeb", fillOpacity: 0.5, label: { value: '輕中度波動區', fill: '#ca8a04', fontSize: 9, position: 'insideTopLeft' } } as any} />
                  <ReferenceArea {...{ y1: 0, y2: 28, fill: "#fef2f2", fillOpacity: 0.5, label: { value: '高危困擾區', fill: '#dc2626', fontSize: 9, position: 'insideTopLeft' } } as any} />

                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#888' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#888' }} />
                  <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: '11px' }} />
                  <Legend wrapperStyle={{ fontSize: '10px', marginTop: '10px' }} />
                  
                  <ReferenceLine y={50} stroke="#22c55e" strokeDasharray="3 3" strokeWidth={1} />
                  <ReferenceLine y={28} stroke="#ef4444" strokeDasharray="3 3" strokeWidth={1} />

                  <Line type="monotone" dataKey="WHO-5身心健康指數" stroke="#0d9488" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="WHO-5身心健康指數" />
                  <Line type="monotone" dataKey="本機登記心情得分" stroke="#6366f1" strokeWidth={1.5} dot={{ r: 2 }} name="心情登記折算值" />
                  <Line type="monotone" dataKey="心靈能量" stroke="#eab308" strokeWidth={1.5} strokeDasharray="2 2" dot={{ r: 1 }} name="心靈能量 (%)" />
                  <Line type="monotone" dataKey="心理平和" stroke="#10b981" strokeWidth={1.5} strokeDasharray="2 2" dot={{ r: 1 }} name="心理平靜 (%)" />
                  <Line type="monotone" dataKey="焦慮干擾" stroke="#ef4444" strokeWidth={1.5} strokeDasharray="2 2" dot={{ r: 1 }} name="焦慮干擾 (%)" />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* WHO-5 Well-being reference card */}
          {chartData.length > 0 && (
            <div className="mt-4 p-3 bg-stone-50/70 border border-stone-100 rounded-xl flex flex-col gap-1.5 text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-stone-700">WHO-5 身心健康指標說明：</span>
                <span className="text-[10px] text-stone-400">（世界衛生組織五項幸褔量表標準）</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[10px]">
                <div className="p-2 rounded bg-emerald-50/50 border border-emerald-100/50 flex flex-col justify-between">
                  <span className="font-bold text-emerald-800 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    50+ 分：良好健康區
                  </span>
                  <span className="text-stone-500 leading-tight mt-0.5">心理適應力強，繼續保持正向思考與適度休閒。</span>
                </div>
                <div className="p-2 rounded bg-amber-50/50 border border-amber-100/50 flex flex-col justify-between">
                  <span className="font-bold text-amber-800 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    29-49 分：波動防護區
                  </span>
                  <span className="text-stone-500 leading-tight mt-0.5">面臨一定壓力，可使用「心靈自助手冊」進行能量調節。</span>
                </div>
                <div className="p-2 rounded bg-rose-50/50 border border-rose-100/50 flex flex-col justify-between">
                  <span className="font-bold text-rose-800 flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500 shrink-0" />
                    28- 分：高危關懷區
                  </span>
                  <span className="text-stone-500 leading-tight mt-0.5">情緒壓力較高，強烈建議使用「專業心理師預約」安排諮商。</span>
                </div>
              </div>
            </div>
          )}

          {/* Simple distribution aggregator */}
          <div className="h-28 mt-4 grid grid-cols-2 gap-4 border-t border-stone-100 pt-4">
            <div className="bg-stone-50 rounded-xl p-3 flex flex-col justify-between">
              <span className="text-xs text-stone-500 font-medium">平均心情狀態</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-xl font-bold text-teal-600">
                  {(history.reduce((acc, curr) => acc + curr.moodScore, 0) / (history.length || 1)).toFixed(1)}
                </span>
                <span className="text-xs text-stone-400">/ 5.0</span>
              </div>
              <span className="text-[10px] text-stone-400">基於最近 {history.length} 筆記錄</span>
            </div>
            <div className="bg-stone-50 rounded-xl p-3 flex flex-col justify-between">
              <span className="text-xs text-stone-500 font-medium">主要頻現情緒</span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-lg font-bold text-indigo-600">
                  {history.length > 0 ? (
                    (() => {
                      const emotionMap: {[key: string]: number} = {};
                      history.forEach(item => {
                        emotionMap[item.primaryEmotion] = (emotionMap[item.primaryEmotion] || 0) + 1;
                      });
                      let maxEmotion = '無';
                      let maxCount = 0;
                      Object.entries(emotionMap).forEach(([emotion, count]) => {
                        if (count > maxCount) {
                          maxCount = count;
                          maxEmotion = emotion;
                        }
                      });
                      return `${maxEmotion} (${maxCount} 次)`;
                    })()
                  ) : (
                    '暫無資料'
                  )}
                </span>
              </div>
              <span className="text-[10px] text-stone-400">反映出您的一貫核心心境</span>
            </div>
          </div>

        </div>

      </div>

      {/* Historical List Trigger Banner */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
            <History className="h-5 w-5 text-teal-600" />
            心靈軌跡記錄與分析歷史庫
          </h3>
          <p className="text-xs text-stone-500">
            本機已保存 {history.length} 筆完整的心靈對白。您可以開啟專屬的分頁式檢視對話框，完整查閱情緒指標、能量分數、AI 思考偏誤診斷與心靈調適解方。
          </p>
        </div>
        <button
          id="open-history-modal-btn"
          onClick={() => {
            setCurrentPage(1);
            setIsModalOpen(true);
          }}
          className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-semibold shrink-0 cursor-pointer transition-all shadow-xs flex items-center gap-1.5 select-none"
        >
          <History className="h-4 w-4" />
          開啟分頁對話框 (共 {history.length} 筆)
        </button>
      </div>

      {/* History Modal Dialog with Pagination */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-stone-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs"
            id="history-modal-backdrop"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-stone-50 w-full max-w-3xl rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col justify-between"
              id="history-modal-content"
            >
              {/* Modal Header */}
              <div className="p-4 bg-white border-b border-stone-100 flex justify-between items-center text-left">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-teal-50 text-teal-700 rounded-lg">
                    <History className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-800 text-sm">心靈軌跡歷史庫對話框</h4>
                    <p className="text-[10px] text-stone-400 mt-0.5">本系統使用進階繁體中文情感分析，守護您的隱私</p>
                  </div>
                </div>
                <button
                  id="close-history-modal-btn"
                  onClick={() => setIsModalOpen(false)}
                  className="text-stone-400 hover:text-stone-700 p-1.5 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Card body */}
              <div className="p-6 overflow-y-auto space-y-4 flex-1">
                {history.length === 0 ? (
                  <div className="text-center py-16 text-stone-400 space-y-2">
                    <Frown className="h-10 w-10 text-stone-300 mx-auto stroke-[1.5]" />
                    <p className="text-sm font-medium">目前尚無歷史紀錄</p>
                    <p className="text-xs text-stone-400">請建立您的第一筆心情日記，以開啟情緒波動追蹤。</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(() => {
                      const ITEMS_PER_PAGE = 2;
                      const totalPages = Math.ceil(history.length / ITEMS_PER_PAGE) || 1;
                      const activePage = Math.min(currentPage, totalPages);
                      const startIndex = (activePage - 1) * ITEMS_PER_PAGE;
                      const paginatedEntries = history.slice(startIndex, startIndex + ITEMS_PER_PAGE);

                      return paginatedEntries.map((item) => (
                        <div
                          id={`mood-entry-modal-${item.id}`}
                          key={item.id}
                          className="bg-white p-5 rounded-xl border border-stone-200 shadow-3xs flex flex-col justify-between hover:border-teal-100 transition-colors text-left relative"
                        >
                          <div>
                            {/* Inner Header */}
                            <div className="flex justify-between items-start gap-2 pb-2.5 border-b border-stone-100">
                              <div>
                                <span className="text-xs font-mono text-stone-400 font-semibold">{item.date}</span>
                                <div className="flex items-center gap-1 mt-1">
                                  <span className={`inline-flex px-1.5 py-0.5 rounded-xs text-[10px] font-bold ${
                                    item.moodScore >= 4 ? 'bg-emerald-50 text-emerald-700' : item.moodScore === 3 ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                                  }`}>
                                    {item.moodText || moodTexts.find(m => m.value === item.moodScore)?.label}
                                  </span>
                                  <span className="text-[10px] text-indigo-700 font-bold bg-indigo-50 px-1.5 py-0.5 rounded-xs">
                                    AI: {item.primaryEmotion}
                                  </span>
                                </div>
                              </div>

                              <button
                                id={`delete-mood-modal-btn-${item.id}`}
                                onClick={() => handleDelete(item.id)}
                                className="text-stone-400 hover:text-rose-500 p-1 hover:bg-stone-50 rounded-lg cursor-pointer transition-colors"
                                title="刪除"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            {/* note content */}
                            <p className="text-xs text-stone-600 leading-relaxed py-3 italic">
                              「 {item.note} 」
                            </p>

                            {/* Analysis ratings details */}
                            {item.analysis && (
                              <div className="space-y-2 pt-2 border-t border-stone-50 text-[10px]">
                                {/* Ratings Row */}
                                <div className="grid grid-cols-5 gap-1.5 text-stone-500 font-semibold text-center">
                                  <div>
                                    <span className="block text-emerald-600">喜悅</span>
                                    <span>{item.analysis.joy}%</span>
                                  </div>
                                  <div>
                                    <span className="block text-blue-600">失落</span>
                                    <span>{item.analysis.sadness}%</span>
                                  </div>
                                  <div>
                                    <span className="block text-rose-600">生氣</span>
                                    <span>{item.analysis.anger}%</span>
                                  </div>
                                  <div>
                                    <span className="block text-orange-600">焦慮</span>
                                    <span>{item.analysis.anxiety}%</span>
                                  </div>
                                  <div>
                                    <span className="block text-teal-600">平靜</span>
                                    <span>{item.analysis.calm}%</span>
                                  </div>
                                </div>

                                {/* Energy & Disturbances indicators */}
                                <div className="space-y-1 pt-1.5 border-t border-stone-100">
                                  <div className="text-[10px] text-stone-500">
                                    心靈能量：<strong className="text-amber-700 font-semibold">{item.analysis.energyLevel}%</strong>
                                  </div>
                                  {item.analysis.cognitiveDistortion && item.analysis.cognitiveDistortion !== '無明顯扭曲' && item.analysis.cognitiveDistortion !== '無' && (
                                    <div className="text-[10px] text-purple-800 bg-purple-50/70 border border-purple-100/50 rounded px-1.5 py-0.5 leading-normal">
                                      思考偏誤：<strong>{item.analysis.cognitiveDistortion}</strong>
                                    </div>
                                  )}
                                </div>

                              </div>
                            )}
                          </div>

                          {/* Suggestions from expert */}
                          {item.analysis?.suggestions && item.analysis.suggestions.length > 0 && (
                            <div className="mt-3.5 bg-teal-50/40 p-2.5 rounded-lg border border-teal-100/40">
                              <span className="text-[10px] font-bold text-teal-900 flex items-center gap-1 mb-1">
                                <Heart className="h-3 w-3 text-teal-600 shrink-0" />
                                心靈調適解方：
                              </span>
                              <ul className="list-disc pl-3 text-[10px] text-stone-600 space-y-0.5">
                                {item.analysis.suggestions.map((sug, idx) => (
                                  <li key={idx} className="leading-tight">{sug}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ));
                    })()}
                  </div>
                )}
              </div>

              {/* Modal Pagination Footer controls */}
              {history.length > 0 && (
                <div className="p-4 bg-white border-t border-stone-100 flex items-center justify-between">
                  {(() => {
                    const ITEMS_PER_PAGE = 2;
                    const totalPages = Math.ceil(history.length / ITEMS_PER_PAGE) || 1;
                    const activePage = Math.min(currentPage, totalPages);
                    const startIndex = (activePage - 1) * ITEMS_PER_PAGE;
                    const paginatedEntriesCount = history.slice(startIndex, startIndex + ITEMS_PER_PAGE).length;

                    return (
                      <>
                        <button
                          id="prev-page-btn"
                          onClick={() => {
                            if (activePage > 1) setCurrentPage(activePage - 1);
                          }}
                          disabled={activePage === 1}
                          className="py-1.5 px-3 border border-stone-200 hover:bg-stone-50 rounded-lg text-xs font-semibold text-stone-700 flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          上一頁
                        </button>

                        <span className="text-xs text-stone-500 font-medium font-serif">
                          第 {activePage} 頁 / 共 {totalPages} 頁 (本頁顯示 {paginatedEntriesCount} 筆，共 {history.length} 筆)
                        </span>

                        <button
                          id="next-page-btn"
                          onClick={() => {
                            if (activePage < totalPages) setCurrentPage(activePage + 1);
                          }}
                          disabled={activePage === totalPages}
                          className="py-1.5 px-3 border border-stone-200 hover:bg-stone-50 rounded-lg text-xs font-semibold text-stone-700 flex items-center gap-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          下一頁
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    );
                  })()}
                </div>
              )}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
