const Restaurant = require('../models/Restaurant');

exports.getTopRated = async (req, res) => {
  try {
    const { limit = 8, offset = 0 } = req.query;
    const parsedLimit = parseInt(limit);
    const parsedOffset = parseInt(offset);

    const restaurants = await Restaurant.find()
      .sort({ rating: -1, reviews: -1 })
      .skip(parsedOffset)
      .limit(parsedLimit);

    res.json({
      success: true,
      data: restaurants
    });
  } catch (err) {
    console.error("Fetch Top Error:", err);
    res.status(500).json({ success: false, message: 'Server error fetching top rated restaurants' });
  }
};

exports.listRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find(); // removed limit
    res.json(restaurants);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const Menu = require('../models/Menu');

exports.getRestaurant = async (req, res) => {
  try {
    const Restaurant = require('../models/Restaurant');
    const Menu = require('../models/Menu');

    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    let menu = await Menu.findOne({ restaurant: restaurant._id });

    // AUTO-GENERATE MENU IF MISSING
    if (!menu || !menu.categories || menu.categories.length === 0) {
      const TEMPLATES = {
        'Desi': {
          'Main Course': [{ name: 'Chicken Karahi', price: 1200 }, { name: 'Mutton Handi', price: 1800 }, { name: 'Biryani', price: 450 }],
          'Barbecue': [{ name: 'Chicken Tikka', price: 450 }, { name: 'Seekh Kebab', price: 650 }, { name: 'Behari Boti', price: 750 }]
        },
        'Fast Food': {
          'Burgers': [{ name: 'Zinger Burger', price: 550 }, { name: 'Beef Cheese Burger', price: 850 }, { name: 'Jalapeno Burger', price: 750 }],
          'Sandwiches': [{ name: 'Club Sandwich', price: 650 }, { name: 'Steak Sandwich', price: 950 }]
        },
        'Chinese': {
          'Starters': [{ name: 'Dynamite Shrimp', price: 1250 }, { name: 'Spring Rolls', price: 450 }],
          'Mains': [{ name: 'Kung Pao Chicken', price: 1450 }, { name: 'Beef Chilli Dry', price: 1650 }, { name: 'Egg Fried Rice', price: 650 }]
        },
        'Pizza': {
          'Pizzas': [{ name: 'Chicken Tikka Pizza', price: 1450 }, { name: 'Pepperoni Feast', price: 1650 }, { name: 'Veggie Paradise', price: 1250 }],
          'Sides': [{ name: 'Garlic Bread', price: 350 }, { name: 'Potato Wedges', price: 450 }]
        },
        'Cafe': {
          'Beverages': [{ name: 'Spanish Latte', price: 650 }, { name: 'Cold Brew', price: 550 }, { name: 'Cappuccino', price: 450 }],
          'Bakery': [{ name: 'Chocolate Croissant', price: 350 }, { name: 'Blueberry Muffin', price: 450 }]
        }
      };

      const cuisineVal = (restaurant.cuisines?.[0] || "").toLowerCase();
      let selectedTemplate = TEMPLATES['Desi']; // Default

      if (cuisineVal.includes('chinese')) selectedTemplate = TEMPLATES['Chinese'];
      else if (cuisineVal.includes('pizza')) selectedTemplate = TEMPLATES['Pizza'];
      else if (cuisineVal.includes('burger') || cuisineVal.includes('fast')) selectedTemplate = TEMPLATES['Fast Food'];
      else if (cuisineVal.includes('cafe')) selectedTemplate = TEMPLATES['Cafe'];

      const categories = Object.entries(selectedTemplate).map(([catName, items]) => ({
        name: catName,
        items: items.map(i => ({
          ...i,
          category: catName,
          price: i.price + (Math.floor(Math.random() * 11) * 20) - 100, // Random variation +/- 100
          description: `Authentic ${i.name} prepared with fresh ingredients.`
        }))
      }));

      menu = await Menu.findOneAndUpdate(
        { restaurant: restaurant._id },
        { restaurant: restaurant._id, categories, updatedAt: new Date() },
        { upsert: true, new: true }
      );
    }

    const restaurantObj = restaurant.toObject();
    restaurantObj.menuData = menu || { categories: [] };

    res.json(restaurantObj);
  } catch (err) {
    console.error("CRITICAL API ERROR:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getAllForAI = async (req, res) => {
  try {
    // Fetch specifically fields useful for embedding
    const restaurants = await Restaurant.find({},
      'name address cuisines budgets rating reviews description areas categories restaurantId'
    );

    // Map and return restaurants
    res.json(restaurants);
  } catch (err) {
    console.error("AI Fetch Error:", err);
    res.status(500).json({ message: 'Server error fetching for AI' });
  }
};

exports.getExplore = async (req, res) => {
  try {
    // FORCE SEED 20 MENUS ON EVERY EXPLORE HIT IF COUNT < 10
    const Menu = require('../models/Menu');
    const existingCount = await Menu.countDocuments();
    if (existingCount < 10) {
      console.log("CRITICAL: Seeding 20 menus from Explore endpoint...");
      const restaurants = await Restaurant.find().limit(20);
      const menuDocs = restaurants.map(r => ({
        restaurant: r._id,
        categories: [{
          name: "Featured Items",
          items: [
            { name: "Best Seller Pulao", price: 650, category: "Main", description: "Freshly cooked." },
            { name: "Creamy Shake", price: 350, category: "Drinks", description: "Thick and cold." }
          ]
        }]
      }));
      await Menu.deleteMany({});
      await Menu.insertMany(menuDocs);
    }

    const { neLat, neLng, swLat, swLng, cuisine, price, search, polygon, outdoor } = req.query;
    console.log("DEBUG EXPLORE QUERY:", JSON.stringify(req.query));

    let query = {};
    let conditions = [];

    // 1. Location Condition
    let locationConditions = [];
    if (polygon) {
      try {
        const points = JSON.parse(polygon);
        if (points.length > 0 && (points[0].lat !== points[points.length - 1].lat || points[0].lng !== points[points.length - 1].lng)) {
          points.push(points[0]);
        }
        const coordinates = [points.map(p => [p.lng, p.lat])];
        locationConditions.push({
          $geoWithin: { $geometry: { type: "Polygon", coordinates: coordinates } }
        });
      } catch (e) { console.error("Invalid polygon data", e); }
    }

    if (neLat && neLng && swLat && swLng) {
      locationConditions.push({
        $geoWithin: {
          $box: [
            [parseFloat(swLng), parseFloat(swLat)],
            [parseFloat(neLng), parseFloat(neLat)]
          ]
        }
      });
    }

    // Combine location conditions into the main and conditions
    if (locationConditions.length > 0) {
      // If we have both a polygon and a box, we must $and them for the SAME field
      // MongoDB does this best by putting them both in the main $and conditions array
      locationConditions.forEach(cond => {
        conditions.push({ location: cond });
      });
    }

    // 2. Outdoor Filter
    if (outdoor === 'true') {
      conditions.push({
        $or: [
          { categories: { $regex: 'outdoor', $options: 'i' } },
          { description: { $regex: 'outdoor', $options: 'i' } }
        ]
      });
    }

    // 3. Cuisine Filter
    if (cuisine && cuisine !== 'All') {
      conditions.push({ cuisines: { $in: [cuisine] } });
    }

    // 4. Price Filter
    if (price && price !== 'Any') {
      conditions.push({ budgets: { $in: [price] } });
    }

    // 5. Search Query (Tokenized + Noise Reduction)
    if (search) {
      const noise = ['karachi', 'pakistan', 'sindh', 'street', 'road', 'area', 'near', 'the', 'and'];
      const tokens = search.split(/[\s,.-]+/).filter(t => t.length > 2 && !noise.includes(t.toLowerCase()));

      if (tokens.length > 0) {
        const tokenRegex = new RegExp(tokens.join('|'), 'i');
        conditions.push({
          $or: [
            { name: tokenRegex },
            { address: tokenRegex },
            { cuisines: { $in: [tokenRegex] } },
            { categories: { $in: [tokenRegex] } },
            { areas: { $in: [tokenRegex] } },
            { description: tokenRegex }
          ]
        });
      }
    }

    // Build Final Query
    if (conditions.length > 0) {
      query = { $and: conditions };
    }

    console.log("Constructed MongoDB Query:", JSON.stringify(query));

    // Explicitly include _id to ensure frontend navigation works
    const limit = 2000;
    const restaurants = await Restaurant.find(query)
      .select('_id name address location rating reviews cuisines budgets categories imageUrl image_url')
      .limit(limit)
      .lean();

    res.json(restaurants);

  } catch (err) {
    console.error("Explore Fetch Error:", err);
    res.status(500).json({ message: err.message, stack: err.stack });
  }
};