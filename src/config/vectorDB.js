const { Pinecone } = require('@pinecone-database/pinecone');
require('dotenv').config();

let pinecone;
let index;

async function initVectorDB() {
  // Skip initialisation if no key or index provided
  if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX) {
    console.warn('Pinecone API key or index not set; skipping vector DB init');
    return;
  }
  pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
  // There is no .init() call in the new SDK; index() returns an Index object
  index = pinecone.index(process.env.PINECONE_INDEX);
}

function getIndex() {
  if (!index) {
    throw new Error('Vector DB not initialised.  Call initVectorDB() first.');
  }
  return index;
}

module.exports = { initVectorDB, getIndex };
