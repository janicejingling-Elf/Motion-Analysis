/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON body parser
  app.use(express.json());

  // Initialize Gemini AI Client
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log('Gemini AI Client initialized successfully.');
  } else {
    console.warn('WARN: GEMINI_API_KEY is not set. AI emotional analytics features will run in simulation fallback.');
  }

  // --- API Routes ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', hasAiKey: !!apiKey });
  });

  // route: POST /api/analyze-emotion
  app.post('/api/analyze-emotion', async (req, res) => {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text must be provided as a string' });
    }

    if (!ai) {
      // Fallback response structures so the application works even without an API key
      const fallbackAnalysis = {
        joy: 40,
        sadness: 20,
        anger: 10,
        anxiety: 30,
        calm: 50,
        primaryEmotion: '平靜',
        suggestions: [
          '試著做 3 次慢速呼吸（深吸 4 秒，憋氣 4 秒，徐徐呼出 8 秒）。',
          '這是一則模擬回覆。當設定好 API 金鑰，AI 將為您做高精度的專屬情商分析！'
        ],
        energyLevel: 55,
        cognitiveDistortion: '無明顯扭曲'
      };
      return res.json({ analysis: fallbackAnalysis, simulated: true });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `請分析以下心理諮商訪談/心情日記的文字內容。判斷發話者的心理狀態與情緒反應。\n\n文字內容：\n"${text}"`,
        config: {
          systemInstruction: '你是一位專業的心理學教授與情緒分析專家。請精確解構發話者的繁體中文（傳統中文：Taiwan / HK standard）短文情緒，並依據特定格式返回 JSON 物件。不要輸出任何 markdown 或額外註解。情緒分數（joy, sadness, anger, anxiety, calm）均為 0 至 100 之間。suggestions 應包含 2 至 3 條正面的心靈自助或關懷方案。cognitiveDistortion 如果有的話可以指出，沒有則填入 null 或「無」。',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              joy: { type: Type.INTEGER, description: '快樂、滿足感的分數，0-100' },
              sadness: { type: Type.INTEGER, description: '悲傷、失落感的分數，0-100' },
              anger: { type: Type.INTEGER, description: '生氣、忿恨感的分數，0-100' },
              anxiety: { type: Type.INTEGER, description: '焦慮、恐慌或緊繃感的分數，0-100' },
              calm: { type: Type.INTEGER, description: '平靜、放鬆感的分數，0-100' },
              primaryEmotion: { type: Type.STRING, description: '主导情緒名稱（如：平靜、焦慮、失落、感恩、愧疚、憤怒等）' },
              suggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '情緒舒緩與自我關懷的繁體中文具體指引，請使用溫柔共情的語氣'
              },
              energyLevel: { type: Type.INTEGER, description: '心靈能量水平，0-100' },
              cognitiveDistortion: { type: Type.STRING, description: '寫出發話者可能帶有的認知扭曲謬誤，例如有「非黑即白」、「過度概括」、「災難化思考」、「讀心術謬誤」或「無明顯扭曲」' }
            },
            required: ['joy', 'sadness', 'anger', 'anxiety', 'calm', 'primaryEmotion', 'suggestions', 'energyLevel']
          }
        }
      });

      const result = JSON.parse(response.text?.trim() || '{}');
      return res.json({ analysis: result, simulated: false });
    } catch (error: any) {
      console.error('Gemini Emotion Analysis Error:', error);
      return res.status(500).json({ error: error.message || 'AI Emotion Analysis Failed' });
    }
  });

  // route: POST /api/anonymous-chat
  app.post('/api/anonymous-chat', async (req, res) => {
    const { messages, userMessage } = req.body;
    if (!userMessage || typeof userMessage !== 'string') {
      return res.status(400).json({ error: 'userMessage must be provided as a string' });
    }

    if (!ai) {
      // Mock Response for clean local UX when key is absent
      const mockReplies = [
        "謝謝你願意跟我說這些。我聽到了。你現在身上背負的壓力一定很大吧？這真的很不容易。請深呼吸，這裡是一個完全匿名且安全的空間，你可以隨時停下來，我也會一直陪伴著你。",
        "聽起來這件事讓你感到有些困擾與迷茫。你已經做得很好了，別對自己太嚴苛。我們可以聊聊你當下最想舒緩的感受是什麼？",
        "我感受到文字背後的疲憊與無力。如果你願意，讓我們慢慢抽絲剝繭，看看是不是有哪些思考習慣讓我們一不小心掉進了焦慮的黑洞呢？"
      ];
      const randomReply = mockReplies[Math.floor(Math.random() * mockReplies.length)];
      const fallbackAnalysis = {
        joy: 30,
        sadness: 35,
        anger: 15,
        anxiety: 45,
        calm: 40,
        primaryEmotion: '混亂且疲憊',
        suggestions: [
          '給自己 5 分鐘，不作任何判斷，安靜地坐著。',
          '在身邊倒一杯熱水，感受水杯傳來的溫度。'
        ],
        energyLevel: 45,
        cognitiveDistortion: '有些微過度概括的傾向'
      };
      
      return res.json({
        reply: randomReply,
        emotionAnalysis: fallbackAnalysis,
        simulated: true
      });
    }

    try {
      // Format chat history for Gemini API
      // Since it requires a specific system instruction, we pass it inside systemInstruction
      // We'll feed the previous exchange as query
      const formattedHistory = (messages || []).map((msg: any) => {
        return `${msg.role === 'user' ? '求助者' : '輔導員'}: ${msg.content}`;
      }).join('\n');

      const fullPrompt = `${formattedHistory}\n求助者最新對話: ${userMessage}\n\n請以輔導員身分給予溫暖、溫柔、有深度共情的回應（在 reply 屬性），並給出目前的情緒分析。`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: fullPrompt,
        config: {
          systemInstruction: '你是一位溫暖、專業、具有共情能力的匿名心理諮商伴侶。請傾聽使用者傾訴的困擾，給予繁體中文的回覆（不要有簡體字與大陸用語，例如：不用「諮詢」，改用「諮商」；不用「信息」，改用「訊息」；不用「支持」，改用「支持或陪伴」）。在你的 JSON 響應中，必須包含兩個核心屬性：\n1. reply: 字數大約 150 - 300 字，言詞有溫度、傾聽、同理、不說教、不用高高在上的專業術語。\n2. emotionAnalysis: 對此次發言做深度剖析。評估 joy, sadness, anger, anxiety, calm 介於 0-100 之間；primaryEmotion 中文情緒名稱（例如：孤獨、委屈、自責、焦慮、憂傷、平靜）；suggestions 至少兩項具體的溫暖行動方案，以及 cognitiveDistortion 對應的思考扭曲偏誤（如：災難化、讀心術、過度自責、無明顯扭曲等）。',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING, description: '溫暖同理的心理陪伴對話回覆' },
              emotionAnalysis: {
                type: Type.OBJECT,
                properties: {
                  joy: { type: Type.INTEGER },
                  sadness: { type: Type.INTEGER },
                  anger: { type: Type.INTEGER },
                  anxiety: { type: Type.INTEGER },
                  calm: { type: Type.INTEGER },
                  primaryEmotion: { type: Type.STRING },
                  suggestions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  energyLevel: { type: Type.INTEGER, description: '目前的精神/心靈能量 (0-100)' },
                  cognitiveDistortion: { type: Type.STRING }
                },
                required: ['joy', 'sadness', 'anger', 'anxiety', 'calm', 'primaryEmotion', 'suggestions', 'energyLevel']
              }
            },
            required: ['reply', 'emotionAnalysis']
          }
        }
      });

      const parsedResponse = JSON.parse(response.text?.trim() || '{}');
      return res.json({
        reply: parsedResponse.reply,
        emotionAnalysis: parsedResponse.emotionAnalysis,
        simulated: false
      });
    } catch (error: any) {
      console.error('Anonymous Psych Chat Error:', error);
      return res.status(500).json({ error: error.message || 'Psych Chat API Failed' });
    }
  });


  // --- Vite Dev Middleware and Production Static Assets ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite development server linked as Express middleware.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Serve index.html for SPAs in prod, using standard route wildcard
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Production static build serving from:', distPath);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express custom server started. Host: http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup crash:', err);
});
