/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { Counselor, Appointment } from '../types';
import { COUNSELORS } from '../data';
import { 
  Calendar, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  CheckCircle, 
  AlertCircle,
  FileText,
  Video,
  X,
  Search,
  Check,
  Building,
  DollarSign,
  Briefcase,
  Star,
  Compass
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const TALENTS = COUNSELORS;
const SPECIALTY_OPTIONS = [
  '全部領域',
  '親密關係',
  '家庭衝突',
  '職場壓力與焦慮',
  '人際關係溝通',
  '學業與生涯焦慮',
  '自我價值認同',
  '憂鬱情緒調適',
  '長期失眠與睡眠障礙'
];

export default function AppointmentManager() {
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('全部領域');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Booking flow states
  const [activeBookingCounselor, setActiveBookingCounselor] = useState<Counselor | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [clientName, setClientName] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [consultationTopic, setConsultationTopic] = useState<string>('情緒心理困擾與調適');
  const [notes, setNotes] = useState<string>('');
  
  // Successfully booked appointments local state list
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: 'apt_preset_1',
      counselorId: 'c1',
      counselorName: '陳婉婷',
      date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // 2 days later
      timeSlot: '14:00',
      clientName: '旅人 6032',
      clientEmail: 'Janice.jingling@gmail.com',
      contactPhone: '0912345678',
      consultationTopic: '親密關係衝突與互動調整',
      notes: '先前和伴侶爭執冷戰，希望在諮商時學習如何打破僵局並理性表達脆弱。',
      status: 'confirmed',
      createdAt: new Date().toISOString()
    }
  ]);

  const [bookingSuccessMsg, setBookingSuccessMsg] = useState<string | null>(null);

  // Helper: Generates upcoming 8 days and figures out which match counselor days
  const getUpcomingDaysForCounselor = (c: Counselor) => {
    const list = [];
    const dayNames = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
    
    for (let i = 1; i <= 9; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const dayOfWeek = d.getDay();
      
      if (c.availability.days.includes(dayOfWeek)) {
        list.push({
          dateStr: d.toISOString().split('T')[0],
          dayName: dayNames[dayOfWeek],
          formatted: `${d.getMonth() + 1}/${d.getDate()}`
        });
      }
    }
    return list;
  };

  const handleOpenBookingModal = (counselor: Counselor) => {
    setActiveBookingCounselor(counselor);
    setSelectedDate('');
    setSelectedSlot('');
    setNotes('');
    setBookingSuccessMsg(null);
  };

  const handleCloseBookingModal = () => {
    setActiveBookingCounselor(null);
  };

  const handleCreateAppointment = (e: FormEvent) => {
    e.preventDefault();
    if (!activeBookingCounselor || !selectedDate || !selectedSlot || !clientName || !clientEmail || !clientPhone) {
      alert('請填寫所有必要的預約資訊！');
      return;
    }

    const newApt: Appointment = {
      id: 'apt_live_' + Date.now(),
      counselorId: activeBookingCounselor.id,
      counselorName: activeBookingCounselor.name,
      date: selectedDate,
      timeSlot: selectedSlot,
      clientName,
      clientEmail,
      contactPhone: clientPhone,
      consultationTopic,
      notes,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    setAppointments(prev => [newApt, ...prev]);
    setBookingSuccessMsg(`恭喜！您與 ${activeBookingCounselor.name} 諮商心理師的預約已建立成功。\n時間為：${selectedDate} (${selectedSlot})。請留意您的電子信箱以獲取視訊連結。`);
    
    // Auto-close modal after brief display
    setTimeout(() => {
      setActiveBookingCounselor(null);
      setBookingSuccessMsg(null);
    }, 4000);
  };

  const handleCancelAppointment = (id: string) => {
    if (window.confirm('確定要取消此項諮商預約設定嗎？這將會取消保留您的時段。')) {
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'cancelled' as const } : a));
    }
  };

  // Filter counselors based on selection and text
  const filteredCounselors = TALENTS.filter(c => {
    const matchSpecialty = selectedSpecialty === '全部領域' || c.specialties.some(s => s.includes(selectedSpecialty) || selectedSpecialty.includes(s));
    const matchQuery = c.name.includes(searchQuery) || c.specialties.join(',').includes(searchQuery) || c.title.includes(searchQuery);
    return matchSpecialty && matchQuery;
  });

  return (
    <div className="space-y-8 text-left" id="appointment-manager-root">
      
      {/* Search Header banner */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-stone-800 flex items-center gap-2">
              <Compass className="h-5 w-5 text-teal-600" />
              尋找適合您的心靈導師
            </h2>
            <p className="text-xs text-stone-500 mt-1">我們精選多位國家證照心理師，提供一對一視訊或實體諮商服務，助您重獲心靈安定。</p>
          </div>
          
          {/* Quick search input */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
            <input
              id="talent-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜尋諮商師姓名或專業..."
              className="w-full text-xs pl-10 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 outline-hidden transition-all bg-white"
            />
          </div>
        </div>

        {/* Categories specialties pill slider */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-stone-100">
          {SPECIALTY_OPTIONS.map((opt) => (
            <button
              id={`pill-${opt}`}
              key={opt}
              onClick={() => setSelectedSpecialty(opt)}
              className={`py-1.5 px-3 rounded-full text-xs font-medium cursor-pointer transition-all duration-200 ${
                selectedSpecialty === opt
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'bg-stone-50 hover:bg-stone-100 text-stone-600 border border-stone-200/50'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Counselors List browser */}
        <div className="lg:col-span-8 space-y-6">
          <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
            <Building className="h-4 w-4 text-teal-600" />
            專業諮商師團隊 ({filteredCounselors.length} 位符合)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="counselors-grid">
            {filteredCounselors.map((c) => (
              <div
                id={`counselor-card-${c.id}`}
                key={c.id}
                className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-2xs hover:shadow-xs hover:border-teal-100 flex flex-col justify-between transition-all"
              >
                <div className="space-y-4">
                  
                  {/* Bio brief */}
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-full bg-teal-50 border border-teal-100 text-teal-800 flex items-center justify-center font-bold text-lg shadow-2xs shrink-0 select-none">
                      {c.avatar}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-stone-800 text-base">{c.name}</span>
                        <div className="flex items-center gap-0.5 text-amber-500 text-xs">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          <span className="font-semibold font-serif">{c.rating}</span>
                        </div>
                      </div>
                      <p className="text-xs text-teal-700 font-medium">{c.title}</p>
                    </div>
                  </div>

                  {/* Specialties tags */}
                  <div className="flex flex-wrap gap-1">
                    {c.specialties.map((spec, sidx) => (
                      <span key={sidx} className="bg-stone-50 text-stone-600 border border-stone-100 text-[10px] px-2 py-0.5 rounded-sm">
                        {spec}
                      </span>
                    ))}
                  </div>

                  {/* Counselor short introduction */}
                  <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                    {c.bio}
                  </p>

                  <div className="pt-2 border-t border-stone-50 flex items-center justify-between text-xs text-stone-500">
                    <span>資歷：<strong>{c.experienceYears} 年</strong></span>
                    <span className="text-stone-700 font-medium">諮商資費：<strong className="text-teal-700 font-serif font-bold">${c.consultationFee}</strong> / 50分鐘</span>
                  </div>

                </div>

                <div className="mt-5 pt-3">
                  <button
                    id={`book-btn-${c.id}`}
                    onClick={() => handleOpenBookingModal(c)}
                    className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-2xs flex items-center justify-center gap-1.5"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    立即預約諮商時段
                  </button>
                </div>
              </div>
            ))}

            {filteredCounselors.length === 0 && (
              <div className="col-span-full text-center py-10 bg-white border border-stone-200/80 rounded-2xl text-stone-500">
                <AlertCircle className="h-8 w-8 text-stone-300 mx-auto mb-2" />
                <p className="text-sm">沒有符合條件的諮商心理師，試試清除篩選或更換搜尋關鍵字。</p>
              </div>
            )}
          </div>
        </div>

        {/* Booked appointment dashboard monitor */}
        <div className="lg:col-span-4 space-y-6">
          <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-teal-600" />
            您的預約管理
          </h3>

          <div className="space-y-4" id="booked-list-container">
            {appointments.map((apt) => (
              <div
                id={`booking-card-${apt.id}`}
                key={apt.id}
                className="bg-white p-4 rounded-xl border border-stone-200 shadow-2xs space-y-3 relative overflow-hidden"
              >
                {/* Cancel Stamp watermark if cancelled */}
                {apt.status === 'cancelled' && (
                  <div className="absolute right-2 top-2 bg-rose-50 text-rose-700 text-[10px] font-bold border border-rose-200 px-2 py-0.5 rounded-sm">
                    已取消 Reserve Canceled
                  </div>
                )}

                {apt.status === 'confirmed' && (
                  <div className="absolute right-2 top-2 bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200 px-2 py-0.5 rounded-sm">
                    已確認 Confirmed
                  </div>
                )}

                <div className="text-left space-y-2">
                  <div className="text-xs font-semibold text-stone-900 flex items-center gap-1.5 pt-1">
                    <User className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                    <span>與 <strong>{apt.counselorName}</strong> 的心理諮商</span>
                  </div>

                  <div className="grid grid-cols-1 gap-1 text-[11px] text-stone-500">
                    <div className="flex items-center gap-1 text-stone-600 font-semibold font-serif">
                      <Calendar className="h-3 w-3 text-stone-400 shrink-0" />
                      <span>{apt.date}</span>
                    </div>
                    <div className="flex items-center gap-1 text-stone-600 font-semibold font-serif">
                      <Clock className="h-3 w-3 text-stone-400 shrink-0" />
                      <span>{apt.timeSlot} (50 分鐘線上個諮)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Mail className="h-3 w-3 text-stone-400 shrink-0" />
                      <span>登記信箱: {apt.clientEmail}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileText className="h-3 w-3 text-stone-400 shrink-0" />
                      <span>主軸: {apt.consultationTopic}</span>
                    </div>
                  </div>

                  {apt.notes && (
                    <div className="bg-stone-50 p-2 rounded-lg text-[10px] text-stone-500 leading-normal border border-stone-100">
                      <strong>問題摘要：</strong> {apt.notes}
                    </div>
                  )}
                </div>

                {/* Cancel operations button */}
                {apt.status === 'confirmed' && (
                  <div className="pt-2 border-t border-stone-100 flex justify-between items-center text-[10px]">
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <Video className="h-3.5 w-3.5 shrink-0" /> 已建立專屬視訊房
                    </span>
                    <button
                      id={`cancel-apt-btn-${apt.id}`}
                      onClick={() => handleCancelAppointment(apt.id)}
                      className="text-stone-400 hover:text-rose-500 font-semibold py-1 px-2.5 hover:bg-rose-50 rounded-md cursor-pointer transition-colors"
                    >
                      取消預約
                    </button>
                  </div>
                )}
              </div>
            ))}

            {appointments.length === 0 && (
              <div className="bg-stone-50 border-2 border-dashed border-stone-200 py-10 px-4 rounded-xl text-center text-stone-400">
                <AlertCircle className="h-6 w-6 text-stone-300 mx-auto mb-2" />
                <p className="text-xs">尚無預約。點擊左側諮商師「立即預約」來建立您的專屬諮詢方案。</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Booking Modal sheet with smooth motion animation overlay */}
      <AnimatePresence>
        {activeBookingCounselor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-stone-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs"
            id="modal-backdrop"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col justify-between"
              id="booking-modal-content"
            >
              
              {/* Modal Header */}
              <div className="p-4 bg-teal-50 border-b border-teal-100 flex justify-between items-center text-left">
                <div>
                  <h4 className="font-semibold text-teal-900 text-sm">建立正式心理諮商預約單</h4>
                  <p className="text-[10px] text-teal-700 mt-0.5">諮商師：{activeBookingCounselor.name} ({activeBookingCounselor.title})</p>
                </div>
                <button
                  id="close-modal-btn"
                  onClick={handleCloseBookingModal}
                  className="text-stone-400 hover:text-stone-700 p-1.5 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Success state overlay */}
              {bookingSuccessMsg ? (
                <div className="p-8 text-center space-y-3" id="booking-success-message">
                  <div className="h-12 w-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600 border border-emerald-100">
                    <Check className="h-6 w-6 stroke-[3]" />
                  </div>
                  <h5 className="font-semibold text-stone-800 text-base">建立預約成功！</h5>
                  <p className="text-xs text-stone-600 leading-relaxed whitespace-pre-wrap">
                    {bookingSuccessMsg}
                  </p>
                  <p className="text-[10px] text-stone-400">
                    預約詳細狀態已即時彙整至【您的預約管理】歷史區，您隨時可在此重排。
                  </p>
                </div>
              ) : (
                <form onSubmit={handleCreateAppointment} className="p-5 overflow-y-auto space-y-4 text-xs">
                  
                  {/* Select Upcoming Date */}
                  <div className="space-y-1.5 text-left">
                    <label className="font-semibold text-stone-700 block">1. 挑選預約日期（依心理師班表自動篩選）</label>
                    <div className="grid grid-cols-3 gap-2">
                      {getUpcomingDaysForCounselor(activeBookingCounselor).map((item) => {
                        const isSelected = selectedDate === item.dateStr;
                        return (
                          <button
                            id={`date-option-${item.dateStr}`}
                            key={item.dateStr}
                            type="button"
                            onClick={() => setSelectedDate(item.dateStr)}
                            className={`p-2 rounded-lg border text-center cursor-pointer transition-all ${
                              isSelected 
                                ? 'bg-teal-50 text-teal-800 border-teal-500 ring-2 ring-teal-500/10 font-bold scale-[1.02]' 
                                : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                            }`}
                          >
                            <span className="block text-[9px] text-stone-400">{item.dayName}</span>
                            <span className="block text-xs font-serif">{item.formatted}</span>
                            <span className="block text-[8px] font-mono text-stone-400 mt-0.5">{item.dateStr.substring(5)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Select Time Slot */}
                  {selectedDate && (
                    <div className="space-y-1.5 text-left">
                      <label className="font-semibold text-stone-700 block">2. 選擇可預約時段</label>
                      <div className="flex flex-wrap gap-2">
                        {activeBookingCounselor.availability.slots.map((slot) => {
                          const isSelected = selectedSlot === slot;
                          return (
                            <button
                              id={`slot-option-${slot}`}
                              key={slot}
                              type="button"
                              onClick={() => setSelectedSlot(slot)}
                              className={`py-1.5 px-3 rounded-lg border text-xs cursor-pointer transition-all ${
                                isSelected
                                  ? 'bg-teal-600 text-white border-teal-600 font-bold'
                                  : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Customer personal details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1 text-left">
                      <label className="font-semibold text-stone-700 block">3. 諮詢姓名 / 匿名暱稱</label>
                      <input
                        id="client-name"
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="例如：王小明 或 匿名旅人"
                        className="w-full text-xs p-2 border border-stone-200 bg-stone-50 rounded-lg focus:ring-2 focus:ring-teal-500/25 outline-hidden bg-white"
                      />
                    </div>
                    <div className="space-y-1 text-left">
                      <label className="font-semibold text-stone-700 block">4. 聯絡電子信箱</label>
                      <input
                        id="client-email"
                        type="email"
                        required
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="例如：Janice.jingling@gmail.com"
                        className="w-full text-xs p-2 border border-stone-200 bg-stone-50 rounded-lg focus:ring-2 focus:ring-teal-500/25 outline-hidden bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1 text-left">
                      <label className="font-semibold text-stone-700 block">5. 安全聯絡電話</label>
                      <input
                        id="client-phone"
                        type="tel"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="例如：0912-345-678"
                        className="w-full text-xs p-2 border border-stone-200 bg-stone-50 rounded-lg focus:ring-2 focus:ring-teal-500/25 outline-hidden bg-white"
                      />
                    </div>
                    <div className="space-y-1 text-left">
                      <label className="font-semibold text-stone-700 block">6. 諮商核心主體</label>
                      <select
                        id="consultation-topic"
                        value={consultationTopic}
                        onChange={(e) => setConsultationTopic(e.target.value)}
                        className="w-full text-xs p-2.5 border border-stone-200 bg-stone-50 rounded-lg focus:ring-2 focus:ring-teal-500/25 outline-hidden bg-white"
                      >
                        <option>情緒心理困擾與調適</option>
                        <option>親密關係衝突與互動調整</option>
                        <option>職場高壓焦慮與生涯調職</option>
                        <option>親友驟逝與創傷悲傷輔導</option>
                        <option>失眠恐慌等物質與神經調適</option>
                        <option>其他</option>
                      </select>
                    </div>
                  </div>

                  {/* Summary Notes */}
                  <div className="space-y-1 text-left">
                    <label className="font-semibold text-stone-700 block">7. 心理困擾摘要概述（選填，字數300字以內）</label>
                    <textarea
                      id="client-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="簡潔寫下近期的身心痛苦指標，亦可作為心理諮商前，輔導心理師準備的重要基礎參數..."
                      className="w-full text-xs p-2 border border-stone-200 bg-stone-50 rounded-lg focus:ring-2 focus:ring-teal-500/25 outline-hidden bg-white resize-none"
                      maxLength={300}
                    />
                  </div>

                  {/* Submit container */}
                  <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                    <span className="font-medium text-stone-600">應付費用：<strong className="text-teal-700 select-none">${activeBookingCounselor.consultationFee}</strong></span>
                    
                    <button
                      id="submit-booking-btn"
                      type="submit"
                      disabled={!selectedDate || !selectedSlot}
                      className="py-2.5 px-5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      確認並建立線上預約
                    </button>
                  </div>

                </form>
              )}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
