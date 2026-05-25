/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Counselor {
  id: string;
  name: string;
  title: string;
  avatar: string;
  specialties: string[];
  bio: string;
  experienceYears: number;
  rating: number;
  consultationFee: number;
  availability: {
    days: number[]; // 0: Sunday, 1: Monday, etc.
    slots: string[]; // e.g. ["09:00", "11:00", "14:00", "16:00"]
  };
}

export interface Appointment {
  id: string;
  counselorId: string;
  counselorName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  clientName: string;
  clientEmail: string;
  contactPhone: string;
  consultationTopic: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
}

export interface EmotionAnalysis {
  joy: number; // 0 - 100
  sadness: number;
  anger: number;
  anxiety: number;
  calm: number;
  primaryEmotion: string; // String translated to Chinese, e.g. "平靜", "焦慮", "悲傷"
  suggestions: string[]; // List of mental coping tips
  energyLevel: number; // 0 - 100
  cognitiveDistortion?: string; // Cognitive distortions identified (e.g. "All-or-nothing thinking")
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  emotionAnalysis?: EmotionAnalysis;
}

export interface MoodDiaryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  moodScore: number; // 1 to 5
  primaryEmotion: string;
  note: string;
  analysis?: EmotionAnalysis;
}
