import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json({ limit: '1mb' }));
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Add it in Settings > Secrets.');
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface SubjectInput {
  code: string;
  name: string;
  totalUnits: number;
  completedUnits: number;
}

interface ExamInput {
  name: string;
  subject: string;
  date: string;
  daysLeft: number;
  prep: number;
}

interface ScheduleBlockInput {
  id: string;
  timeRange: string;
  subjectCode: string;
  title: string;
  tag: string;
  completed: boolean;
}

app.post('/api/timetable/generate', async (req, res) => {
  try {
    const {
      subjects = [],
      exams = [],
      hoursPerDay = 4,
      startTime = '18:00',
      endTime = '22:30',
      days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      variationSeed = 0,
    } = req.body as {
      subjects: SubjectInput[];
      exams: ExamInput[];
      hoursPerDay: number;
      startTime: string;
      endTime: string;
      days: string[];
      variationSeed?: number;
    };

    if (!Array.isArray(subjects) || subjects.length === 0) {
      res.status(400).json({ error: 'Please select at least one subject to generate a timetable.' });
      return;
    }
    if (!Array.isArray(days) || days.length === 0) {
      res.status(400).json({ error: 'Please select at least one study day.' });
      return;
    }

    const ai = getGeminiClient();

    const prompt = [
      `Generate an optimized weekly study timetable for a B.Tech CSE Semester 3 student.`,
      `Selected subjects (with mastery): ${JSON.stringify(subjects)}`,
      `Upcoming exams (with days remaining and preparation %): ${JSON.stringify(exams)}`,
      `Available study hours per day: ${hoursPerDay}`,
      `Preferred daily study window: ${startTime} to ${endTime} (format block time ranges in 12-hour format like "06:00 PM – 08:00 PM").`,
      `Selected study days: ${days.join(', ')}`,
      `Variation seed: ${variationSeed} (use this to vary subject ordering/pairings when regenerating).`,
      `Rules:`,
      `1. Return an entry for EVERY day in the selected study days list.`,
      `2. Prioritize subjects with upcoming exams soonest and lower completion/preparation percentage earlier in the week and earlier in the focus window.`,
      `3. For Sunday (if selected), keep total minutes around min(120, hoursPerDay * 60) focused on Weekly Revision & Mock Quiz.`,
      `4. Include 1 to 2 study blocks per day, summing cleanly to roughly ${Math.round(hoursPerDay * 60)} minutes on weekdays/Saturday (with short breaks between blocks).`,
      `5. Format each block duration label like "2h 00m" or "1h 30m", and each day total like "4h 00m".`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are SmartStudy AI, an academic study planner. Output valid JSON strictly adhering to the provided schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summaryNote: {
              type: Type.STRING,
              description: 'Short 1-sentence explanation of how exams and mastery shaped this timetable.',
            },
            days: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  totalLabel: { type: Type.STRING },
                  totalMinutes: { type: Type.INTEGER },
                  subtitle: { type: Type.STRING },
                  blocks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        timeRange: { type: Type.STRING },
                        durationLabel: { type: Type.STRING },
                        durationMinutes: { type: Type.INTEGER },
                        subjectName: { type: Type.STRING },
                        subjectCode: { type: Type.STRING },
                        focusTopic: { type: Type.STRING },
                      },
                      required: ['timeRange', 'durationLabel', 'durationMinutes', 'subjectName', 'subjectCode'],
                    },
                  },
                },
                required: ['day', 'totalLabel', 'totalMinutes', 'blocks'],
              },
            },
          },
          required: ['summaryNote', 'days'],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate AI timetable.';
    const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
    res.status(status).json({ error: message });
  }
});

app.post('/api/schedule/optimize', async (req, res) => {
  try {
    const { schedule = [], exams = [] } = req.body as {
      schedule: ScheduleBlockInput[];
      exams: ExamInput[];
    };

    if (!Array.isArray(schedule) || schedule.length === 0) {
      res.status(400).json({ error: 'No schedule blocks available to optimize.' });
      return;
    }

    const ai = getGeminiClient();

    const prompt = [
      `Optimize today's study schedule blocks for maximum exam readiness.`,
      `Keep already completed blocks completed, and prioritize incomplete blocks by exam proximity and cognitive load.`,
      `Current blocks: ${JSON.stringify(schedule)}`,
      `Upcoming exams: ${JSON.stringify(exams)}`,
      `Return the reordered/optimized list of all ${schedule.length} blocks (preserving their ids and subjectCode) with refreshed titles/tags if helpful, plus a concise 1-sentence recommendation.`,
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are SmartStudy AI. Return strictly valid JSON matching the schema.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendation: {
              type: Type.STRING,
              description: 'Concise 1-sentence rationale for the optimized study order.',
            },
            blocks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  timeRange: { type: Type.STRING },
                  subjectCode: { type: Type.STRING },
                  title: { type: Type.STRING },
                  tag: { type: Type.STRING },
                  completed: { type: Type.BOOLEAN },
                },
                required: ['id', 'timeRange', 'subjectCode', 'title', 'tag', 'completed'],
              },
            },
          },
          required: ['recommendation', 'blocks'],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to optimize schedule.';
    const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd || !fs.existsSync(distDir)) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmartStudy server listening on http://localhost:${PORT}`);
  });
}

startServer();
