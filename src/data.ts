/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Counselor, MoodDiaryEntry } from './types';

export const COUNSELORS: Counselor[] = [
  {
    id: 'c1',
    name: '陳婉婷',
    title: '資深諮商心理師 / 伴侶諮商專家',
    avatar: '婷',
    specialties: ['親密關係', '家庭衝突', '自我價值認同', '憂鬱情緒調適'],
    bio: '擁有超過 10 年的臨床與諮商經驗，專長為運用薩提爾模式與情緒取向焦點治療（EFT），協助伴侶與個人在衝突中找到和諧與理解。深信每個生命都具備自我修復的內在力量。',
    experienceYears: 12,
    rating: 4.9,
    consultationFee: 2000,
    availability: {
      days: [1, 3, 5], // Mon, Wed, Fri
      slots: ['09:00', '10:30', '14:00', '15:30', '19:00']
    }
  },
  {
    id: 'c2',
    name: '林哲源',
    title: '臨床心理師 / 職場心理健康顧問',
    avatar: '源',
    specialties: ['職場壓力與焦慮', '完美主義心理', '人際關係溝通', '生涯發展抉擇'],
    bio: '專攻認知行為治療（CBT）與正念認知療法（MBCT），曾擔任多家百大企業之員工協助方案（EAP）顧問。擅長協助高壓職場中的專業人士調適身心、重塑思考模式，建立健康的生活步調。',
    experienceYears: 8,
    rating: 4.8,
    consultationFee: 2200,
    availability: {
      days: [2, 4, 6], // Tue, Thu, Sat
      slots: ['10:00', '11:30', '14:30', '16:00', '17:30']
    }
  },
  {
    id: 'c3',
    name: '蘇雅晴',
    title: '青少年諮商師 / 藝術治療師',
    avatar: '晴',
    specialties: ['親子衝突', '同儕人際課題', '學業與生涯焦慮', '自卑與核心自尊'],
    bio: '結合諮商心理學與藝術治療，透過非口語的多媒材藝術創作與深度對話，為經歷情緒困擾、迷惘或創傷的青少年及年輕成人提供一個安全、非批判的傾聽空間。',
    experienceYears: 9,
    rating: 5.0,
    consultationFee: 1800,
    availability: {
      days: [1, 2, 4], // Mon, Tue, Thu
      slots: ['09:30', '11:00', '13:30', '15:00', '16:30']
    }
  },
  {
    id: 'c4',
    name: '高明輝',
    title: '身心靈整合治療師 / 睡眠調適專家',
    avatar: '輝',
    specialties: ['長期失眠與睡眠障礙', '創傷復原與減壓', '焦慮症與恐慌', '悲傷輔導與喪慟'],
    bio: '前醫學中心心理諮商主任，擅長整合身體感受經驗療法（Somatic Experiencing）、催眠治療與生理回饋，從身體出發釋放深層緊繃，改善長期神經系統過載導致的失眠與各類焦慮困擾。',
    experienceYears: 15,
    rating: 4.9,
    consultationFee: 2500,
    availability: {
      days: [3, 5, 6], // Wed, Fri, Sat
      slots: ['14:00', '15:30', '17:00', '19:00', '20:30']
    }
  }
];

export const STATIC_HOTLINES = [
  { name: '衛生福利部安心專線', number: '1925', desc: '不分二六點二十四小時，免付費心理諮商專線' },
  { name: '生命線協談專線', number: '1995', desc: '二六點二十四小時生命協談、自殺防治熱線' },
  { name: '張老師專線', number: '1980', desc: '提供心理情緒支持與生活輔導' },
  { name: '家庭暴力防治保護專線', number: '113', desc: '全國免付費保護專線，提供二十四小時家暴防治協談' }
];

export const INITIAL_MOOD_HISTORY: MoodDiaryEntry[] = [
  {
    id: 'm1',
    date: '2026-05-19',
    moodScore: 4,
    primaryEmotion: '平靜',
    note: '今天早上做了一段冥想，上班時的心態放鬆了許多，遇到突發狀況也更能容忍。',
    analysis: {
      joy: 65,
      sadness: 10,
      anger: 5,
      anxiety: 15,
      calm: 85,
      primaryEmotion: '平靜',
      energyLevel: 60,
      suggestions: ['正念冥想的效果很好，明天可以繼續維持這個早晨習慣。', '多和同事聊天能拉近人際社交聯結']
    }
  },
  {
    id: 'm2',
    date: '2026-05-20',
    moodScore: 2,
    primaryEmotion: '焦慮',
    note: '專案審核臨時被修改，有很多額外的工作量。一整天都覺得心跳好快，有一點喘不過氣。',
    analysis: {
      joy: 20,
      sadness: 40,
      anger: 30,
      anxiety: 80,
      calm: 30,
      primaryEmotion: '焦慮',
      energyLevel: 45,
      cognitiveDistortion: '災難化思考 (Catastrophizing)',
      suggestions: ['嘗試深沉腹式呼吸：吸氣4秒、憋氣4秒、呼氣6秒。', '理清目前的待辦清單，著眼於眼前的第一步，不必一次想完所有未發生的事情。']
    }
  },
  {
    id: 'm3',
    date: '2026-05-21',
    moodScore: 3,
    primaryEmotion: '委屈',
    note: '跟家人有些意見不合，覺得對方總是不理解我真正的感受，只知道一味要求。',
    analysis: {
      joy: 30,
      sadness: 65,
      anger: 40,
      anxiety: 35,
      calm: 40,
      primaryEmotion: '悲傷',
      energyLevel: 35,
      cognitiveDistortion: '讀心術謬誤 (Mind Reading)',
      suggestions: ['試著書寫一封不寄出的信，宣洩你心中的委屈，對整理思緒很有幫助。', '尋找支持你的朋友聊聊天，接受情緒的宣洩與溫暖拥抱。']
    }
  },
  {
    id: 'm4',
    date: '2026-05-22',
    moodScore: 4,
    primaryEmotion: '欣慰',
    note: '專案終於通過一階段審核！跟組員一起吃晚餐大聊了一頓，釋放了累積一週的緊繃感。',
    analysis: {
      joy: 80,
      sadness: 15,
      anger: 5,
      anxiety: 20,
      calm: 75,
      primaryEmotion: '喜悅',
      energyLevel: 80,
      suggestions: ['慶祝自己小小的成就，把這份積極的感覺記錄下來，作為困境時的力量。', '繼續與夥伴維持正面的交流。']
    }
  },
  {
    id: 'm5',
    date: '2026-05-23',
    moodScore: 5,
    primaryEmotion: '放鬆',
    note: '放假去爬山，大自然的翠綠與新鮮空氣讓我徹底充電。久違地感覺到整個人很輕盈。',
    analysis: {
      joy: 90,
      sadness: 5,
      anger: 5,
      anxiety: 10,
      calm: 95,
      primaryEmotion: '平靜',
      energyLevel: 85,
      suggestions: ['大自然是極佳的解壓藥劑，試著每隔一到兩周就給自己安排一次親近自然的行程。']
    }
  }
];
