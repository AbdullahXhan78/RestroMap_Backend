const fetch = require('node-fetch');
require('dotenv').config();

async function getWeather(city) {
  const resp = await fetch('https://api.openweathermap.org/data/2.5/weather?q=' + encodeURIComponent(city) + '&appid=' + process.env.OPENWEATHER_API_KEY + '&units=metric');
  if (!resp.ok) throw new Error('Failed to fetch weather');
  const data = await resp.json();
  return data;
}

module.exports = { getWeather };