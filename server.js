require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

async function askOpenAI(prompt) {
  const res = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
      input: prompt
    })
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`OpenAI error: ${res.status} ${errorText}`);
  }

  const data = await res.json();
  return data.output_text || 'OpenAI 沒有返回文字內容';
}

async function askClaude(prompt) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: process.env.CLAUDE_MODEL || 'claude-3-5-sonnet-latest',
      max_tokens: 1000,
      messages: [
        { role: 'user', content: prompt }
      ]
    })
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Anthropic error: ${res.status} ${errorText}`);
  }

  const data = await res.json();
  return data.content?.[0]?.text || 'Claude 沒有返回文字內容';
}

async function askGemini(prompt) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ]
    })
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Gemini error: ${res.status} ${errorText}`);
  }

  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.map(p => p.text).join('\n') || 'Gemini 沒有返回文字內容';
}

app.post('/api/ask', async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({ error: '請輸入問題' });
    }

    const tasks = [
      askGemini(prompt),
      askOpenAI(prompt),
      askClaude(prompt)
    ];

    const [gemini, chatgpt, claude] = await Promise.allSettled(tasks);

    res.json({
      prompt,
      results: {
        gemini: gemini.status === 'fulfilled' ? { ok: true, text: gemini.value } : { ok: false, text: gemini.reason.message },
        chatgpt: chatgpt.status === 'fulfilled' ? { ok: true, text: chatgpt.value } : { ok: false, text: chatgpt.reason.message },
        claude: claude.status === 'fulfilled' ? { ok: true, text: claude.value } : { ok: false, text: claude.reason.message }
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message || '伺服器錯誤' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
