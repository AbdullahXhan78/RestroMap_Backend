const { createEmbedding } = require('./embeddingService');
const { getIndex } = require('../config/vectorDB');
const Restaurant = require('../models/Restaurant');
const { callLLM } = require('../config/llm');

// Search vector DB and generate an answer for a user query.
async function answerQuery(message) {
  // 1. Embed the user query
  const queryEmbedding = await createEmbedding(message);
  // 2. Query the vector index for similar restaurants
  let results;
  try {
    const index = getIndex();
    const searchResponse = await index.query({
      queryRequest: {
        vector: queryEmbedding,
        topK: 5,
        includeMetadata: true,
      },
    });
    results = searchResponse.matches || [];
  } catch (err) {
    console.warn('Vector DB search failed; returning empty results:', err.message);
    results = [];
  }
  // 3. Fetch full restaurant documents
  const ids = results.map((m) => m.id);
  let restaurants = [];
  if (ids.length) {
    restaurants = await Restaurant.find({ _id: { $in: ids } });
  }
  // 4. Compose prompt for LLM
  const restaurantsDesc = restaurants
    .map((r, idx) => `${idx + 1}. ${r.name}, rating ${r.rating || 'N/A'}, address: ${r.address}.`)
    .join('\n');
  const prompt = `A user asked: "${message}". Here are ${restaurants.length} restaurants:\n${restaurantsDesc}\nSuggest the best 2 and explain why.`;
  // 5. Call LLM
  const answer = await callLLM(prompt);
  return answer;
}

module.exports = { answerQuery };