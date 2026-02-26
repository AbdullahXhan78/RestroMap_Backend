const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const Restaurant = require('../src/models/Restaurant');
require('dotenv').config();

async function loadCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    if (!fs.existsSync(filePath)) {
      console.warn(`File not found: ${filePath}`);
      return resolve([]);
    }
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
}

function groupByRestaurant(list) {
  const map = new Map();
  list.forEach(item => {
    const rid = item.restaurant_id;
    if (!map.has(rid)) map.set(rid, []);
    map.get(rid).push(item);
  });
  return map;
}

async function importData() {
  console.log("Starting data import...");
  const baseDir = path.join(__dirname, '../../dataset_csvs/dataset_csvs');

  // Load lookup tables
  const budgets = await loadCSV(path.join(baseDir, 'budgets.csv'));
  const cuisines = await loadCSV(path.join(baseDir, 'cuisines.csv'));
  const moods = await loadCSV(path.join(baseDir, 'moods.csv'));
  const weathers = await loadCSV(path.join(baseDir, 'weather.csv'));
  const areas = await loadCSV(path.join(baseDir, 'areas.csv'));
  const categories = await loadCSV(path.join(baseDir, 'categories.csv'));

  const budgetLookup = Object.fromEntries(budgets.map(b => [b.id, b.budget]));
  const cuisineLookup = Object.fromEntries(cuisines.map(c => [c.id, c.cuisine]));
  const moodLookup = Object.fromEntries(moods.map(m => [m.id, m.mood]));
  const weatherLookup = Object.fromEntries(weathers.map(w => [w.id, w.weather]));
  const areaLookup = Object.fromEntries(areas.map(a => [a.id, a.area]));
  const categoryLookup = Object.fromEntries(categories.map(c => [c.id, c.category]));

  // Load relation tables
  const restBudget = groupByRestaurant(await loadCSV(path.join(baseDir, 'restaurant_budget.csv')));
  const restCuisine = groupByRestaurant(await loadCSV(path.join(baseDir, 'restaurant_cuisine.csv')));
  const restMood = groupByRestaurant(await loadCSV(path.join(baseDir, 'restaurant_mood.csv')));
  const restWeather = groupByRestaurant(await loadCSV(path.join(baseDir, 'restaurant_weather.csv')));
  const restArea = groupByRestaurant(await loadCSV(path.join(baseDir, 'restaurant_area.csv')));
  const restCategory = groupByRestaurant(await loadCSV(path.join(baseDir, 'restaurant_category.csv')));

  // Load main restaurants
  const restaurants = await loadCSV(path.join(baseDir, 'restaurants.csv'));
  console.log(`Processing ${restaurants.length} restaurants...`);

  const docs = restaurants.map(r => {
    const id = r.id;

    const getMapped = (groupMap, lookup, key) => {
      const relations = groupMap.get(id) || [];
      return relations.map(rel => lookup[rel[key]]).filter(Boolean);
    };

    return {
      restaurantId: r.id,
      name: r.name,
      address: r.address,
      rating: r.rating ? parseFloat(r.rating) : null,
      reviews: r.reviews ? parseInt(r.reviews) : null,
      location: {
        type: 'Point',
        coordinates: [parseFloat(r.lng) || 0, parseFloat(r.lat) || 0]
      },
      placeId: r.place_id || `manual_${r.id}`,
      imageUrl: r.image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&q=80",
      budgets: getMapped(restBudget, budgetLookup, 'budget_id'),
      cuisines: getMapped(restCuisine, cuisineLookup, 'cuisine_id'),
      moods: getMapped(restMood, moodLookup, 'mood_id'),
      weather: getMapped(restWeather, weatherLookup, 'weather_id'),
      areas: getMapped(restArea, areaLookup, 'area_id'),
      categories: getMapped(restCategory, categoryLookup, 'category_id'),
      isActive: true
    };
  });

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB. Clearing existing data...");
    await Restaurant.deleteMany({});

    console.log(`Inserting ${docs.length} documents...`);
    // Use insertMany with high chunk size or default
    const result = await Restaurant.insertMany(docs);
    console.log(`Successfully imported ${result.length} restaurants.`);

    process.exit(0);
  } catch (err) {
    console.error("Import Error:", err);
    process.exit(1);
  }
}

importData().catch(err => {
  console.error("Fatal Error:", err);
  process.exit(1);
});