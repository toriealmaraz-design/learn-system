const { prisma } = require('../config/prisma');
const axios = require('axios');
const { NEXA_LLM_PROVIDERS } = require('../config/constants');

async function callLLM(config, prompt) {
  const { provider, baseUrl, model, apiKey } = config;
  if (!model) throw new Error('No model configured');
  const messages = [{ role: 'user', content: prompt }];
  const systemContext = 'You are a teacher creating quiz questions from a document.';
  const headers = { 'Content-Type': 'application/json' };

  if (provider === NEXA_LLM_PROVIDERS.OPENAI || provider === NEXA_LLM_PROVIDERS.GROQ) {
    if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;
    const res = await axios.post(`${baseUrl}/chat/completions`, { model, messages: [{ role: 'system', content: systemContext }, ...messages] }, { headers, timeout: 60000 });
    return res.data.choices[0].message.content;
  }
  if (provider === NEXA_LLM_PROVIDERS.OLLAMA || provider === NEXA_LLM_PROVIDERS.LMSTUDIO) {
    const res = await axios.post(`${baseUrl}/chat`, { model, messages: [{ role: 'system', content: systemContext }, ...messages] }, { headers, timeout: 60000 });
    return res.data.message?.content || res.data.response || '';
  }
  if (provider === NEXA_LLM_PROVIDERS.GEMINI) {
    const geminiBody = { contents: messages.map(m => ({ role: 'user', parts: [{ text: m.content }] })), systemInstruction: { parts: [{ text: systemContext }] }, generationConfig: {} };
    const res = await axios.post(`${baseUrl}/v1beta/models/${model}:generateContent?key=${apiKey}`, geminiBody, { headers, timeout: 60000 });
    return res.data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }
  if (provider === NEXA_LLM_PROVIDERS.CLAUDE) {
    const res = await axios.post(`${baseUrl}/v1/messages`, { model, system: systemContext, messages }, { headers: { ...headers, 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' }, timeout: 60000 });
    return res.data.content?.[0]?.text || '';
  }
  throw new Error(`Unsupported provider: ${provider}`);
}

function parseQuestions(text) {
  // Strip markdown fences
  let cleaned = text.trim();
  const fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) cleaned = fence[1].trim();
  const arr = JSON.parse(cleaned);
  if (!Array.isArray(arr)) throw new Error('Invalid questions format');
  return arr.map(q => ({
    question: String(q.question || ''),
    options: Array.isArray(q.options) ? q.options.map(String) : [],
    correctAnswer: String(q.correctAnswer || ''),
    explanation: q.explanation ? String(q.explanation) : null,
  }));
}

async function generateQuestions(latexSource, classLevel) {
  const levelNote = classLevel ? `Adjust language and difficulty to suit class level: ${classLevel}.` : '';
  const config = await prisma.nexaAIConfig.findFirst({ where: { enabled: true } });
  if (!config?.enabled || !config.model) {
    throw new Error('No enabled AI model configured. Enable one in Nexa Settings.');
  }
  const prompt = `You are a teacher. Read the following LaTeX document and create 5 multiple-choice questions for students. ${levelNote} Return ONLY a valid JSON array. Each item must have: "question" (string), "options" (array of 4 strings), "correctAnswer" (one of the options), "explanation" (string).\n\nDocument:\n${latexSource}`;
  const reply = await callLLM(config, prompt);
  return parseQuestions(reply);
}

// ─── LIST ───────────────────────────────────────────────────
async function listLessons(req, res) {
  try {
    const items = await prisma.latexLesson.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, createdAt: true, _count: { select: { questions: true } } },
    });
    return res.status(200).json({ success: true, statusCode: 200, data: items });
  } catch (error) {
    console.error('[LIST LATEX LESSONS ERROR]', error.message);
    return res.status(500).json({ success: false, statusCode: 500, message: 'Failed to load lessons.' });
  }
}

// ─── GET ONE (questions without answers for students) ───────
async function getLesson(req, res) {
  try {
    const { id } = req.params;
    const lesson = await prisma.latexLesson.findUnique({
      where: { id },
      include: { questions: true },
    });
    if (!lesson) return res.status(404).json({ success: false, statusCode: 404, message: 'Not found.' });

    const isAdmin = req.user?.role === 'ADMIN';
    const questions = lesson.questions.map(q => ({
      id: q.id,
      question: q.question,
      options: JSON.parse(q.options),
      ...(isAdmin ? { correctAnswer: q.correctAnswer, explanation: q.explanation } : {}),
    }));

    return res.status(200).json({
      success: true,
      statusCode: 200,
      data: { id: lesson.id, title: lesson.title, latexSource: lesson.latexSource, createdAt: lesson.createdAt, questions },
    });
  } catch (error) {
    console.error('[GET LATEX LESSON ERROR]', error.message);
    return res.status(500).json({ success: false, statusCode: 500, message: 'Failed to load lesson.' });
  }
}

// ─── CREATE (admin) ─────────────────────────────────────────
async function createLesson(req, res) {
  try {
    const { title, latexSource, classLevel } = req.body;
    if (!title || !latexSource) {
      return res.status(400).json({ success: false, statusCode: 400, message: 'title and latexSource are required.' });
    }

    const lesson = await prisma.latexLesson.create({ data: { title, latexSource } });

    let questions = [];
    let warning = null;
    try {
      questions = await generateQuestions(latexSource, classLevel);
      await prisma.quizQuestion.createMany({
        data: questions.map(q => ({
          latexLessonId: lesson.id,
          question: q.question,
          options: JSON.stringify(q.options),
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
        })),
      });
    } catch (genErr) {
      warning = `Lesson saved, but question generation failed: ${genErr.message}`;
    }

    const created = await prisma.latexLesson.findUnique({ where: { id: lesson.id }, include: { questions: true } });
    return res.status(201).json({
      success: true,
      statusCode: 201,
      message: warning || 'Lesson created and questions generated.',
      warning,
      data: created,
    });
  } catch (error) {
    console.error('[CREATE LATEX LESSON ERROR]', error.message);
    return res.status(500).json({ success: false, statusCode: 500, message: 'Failed to create lesson.' });
  }
}

// ─── DELETE (admin) ─────────────────────────────────────────
async function deleteLesson(req, res) {
  try {
    const { id } = req.params;
    await prisma.latexLesson.delete({ where: { id } });
    return res.status(200).json({ success: true, statusCode: 200, message: 'Lesson deleted.' });
  } catch (error) {
    console.error('[DELETE LATEX LESSON ERROR]', error.message);
    return res.status(500).json({ success: false, statusCode: 500, message: 'Failed to delete lesson.' });
  }
}

// ─── SUBMIT QUIZ (student) ──────────────────────────────────
async function submitQuiz(req, res) {
  try {
    const { id } = req.params;
    const { answers } = req.body; // { questionId: selectedOption }
    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({ success: false, statusCode: 400, message: 'answers is required.' });
    }

    const lesson = await prisma.latexLesson.findUnique({ where: { id }, include: { questions: true } });
    if (!lesson) return res.status(404).json({ success: false, statusCode: 404, message: 'Not found.' });

    let score = 0;
    const results = lesson.questions.map(q => {
      const selected = answers[q.id];
      const correct = selected === q.correctAnswer;
      if (correct) score += 1;
      return { questionId: q.id, selected: selected || null, correct, correctAnswer: q.correctAnswer, explanation: q.explanation };
    });

    await prisma.quizAttempt.create({
      data: { userId: req.user.userId, latexLessonId: id, score, total: lesson.questions.length },
    });

    return res.status(200).json({
      success: true,
      statusCode: 200,
      data: { score, total: lesson.questions.length, results },
    });
  } catch (error) {
    console.error('[SUBMIT QUIZ ERROR]', error.message);
    return res.status(500).json({ success: false, statusCode: 500, message: 'Failed to submit quiz.' });
  }
}

module.exports = { listLessons, getLesson, createLesson, deleteLesson, submitQuiz };