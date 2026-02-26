// LLM client stub.  Uses OpenAI's Chat API by default.  You can replace this
// with Groq or a locally hosted model via Ollama.
const fetch = require('node-fetch');
require('dotenv').config();

async function callLLM(prompt) {
  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: prompt },
      ],
    }),
  });
  const data = await resp.json();
  return data.choices?.[0]?.message?.content || '';
}

module.exports = { callLLM };