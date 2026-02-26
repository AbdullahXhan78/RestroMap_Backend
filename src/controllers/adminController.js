const User = require('../models/User');
const Review = require('../models/Review');
const Feedback = require('../models/Feedback');
const Restaurant = require('../models/Restaurant');

// Dashboard Stats
exports.getStats = async (req, res) => {
    try {
        const totalRestaurants = await Restaurant.countDocuments();
        const totalUsers = await User.countDocuments();
        const totalReviews = await Review.countDocuments();
        const totalFeedback = await Feedback.countDocuments();

        const avgRatingData = await Review.aggregate([
            { $group: { _id: null, avg: { $avg: '$rating' } } }
        ]);
        const averageRating = avgRatingData.length > 0 ? avgRatingData[0].avg.toFixed(1) : 0;

        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const newSignups = await User.countDocuments({ createdAt: { $gte: startOfDay } });

        // Latest Activity
        const recentReviews = await Review.find().sort({ createdAt: -1 }).limit(5).populate('restaurant', 'name');
        const recentFeedback = await Feedback.find().sort({ createdAt: -1 }).limit(5);

        // Top Rated
        const topRated = await Restaurant.find({ isActive: true }).sort({ rating: -1, reviews: -1 }).limit(5);

        // Chart Data: Budget Distribution
        const budgetDist = await Restaurant.aggregate([
            { $unwind: '$budgets' },
            { $group: { _id: '$budgets', count: { $sum: 1 } } }
        ]);

        const budgetData = budgetDist.map(b => ({ name: b._id, value: b.count }));

        // Existing Growth and Cuisine Data
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const growth = await Restaurant.aggregate([
            { $group: { _id: { $month: '$createdAt' }, count: { $sum: 1 } } },
            { $sort: { '_id': 1 } }
        ]);
        const growthData = growth.map(item => ({ name: months[item._id - 1], restaurants: item.count }));

        const cuisinesCount = await Restaurant.aggregate([
            { $unwind: '$cuisines' },
            { $group: { _id: '$cuisines', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);
        const cuisineData = cuisinesCount.map(item => ({ name: item._id, count: item.count }));

        res.json({
            totalRestaurants,
            totalUsers,
            reviewsCount: totalReviews,
            feedbackCount: totalFeedback,
            averageRating,
            newSignups,
            recentReviews,
            recentFeedback,
            topRated,
            budgetData,
            growthData,
            cuisineData
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

// --- Restaurant Management ---

exports.getAllRestaurants = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const query = search ? { name: { $regex: search, $options: 'i' } } : {};

        const restaurants = await Restaurant.find(query)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const count = await Restaurant.countDocuments(query);

        res.json({
            restaurants,
            totalPages: Math.ceil(count / limit),
            currentPage: page
        });
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.createRestaurant = async (req, res) => {
    try {
        const { name } = req.body;
        const restaurantId = name.toLowerCase().replace(/ /g, '-') + '-' + Date.now();

        const newRestaurant = await Restaurant.create({ ...req.body, restaurantId });
        res.status(201).json(newRestaurant);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.updateRestaurant = async (req, res) => {
    try {
        const updated = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updated) return res.status(404).json({ message: 'Restaurant not found' });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.deleteRestaurant = async (req, res) => {
    try {
        const deleted = await Restaurant.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: 'Restaurant not found' });
        res.json({ message: 'Restaurant deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// --- User Management ---

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.toggleUserBlock = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.status = user.status === 'blocked' ? 'active' : 'blocked';
        await user.save();

        res.json({ message: `User ${user.status}`, user });
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json({ message: `User role updated to ${role}`, user });
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// --- Review Management ---

exports.getAllReviews = async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate('user', 'username email')
            .populate('restaurant', 'name')
            .sort({ createdAt: -1 });

        const reviewsWithNames = reviews.map(r => ({
            ...r._doc,
            displayName: r.user?.username || r.userName || 'Anonymous Reviewer'
        }));

        res.json(reviewsWithNames);
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getReviewsGroupedByRestaurant = async (req, res) => {
    try {
        const grouped = await Review.aggregate([
            {
                $lookup: {
                    from: "users",
                    localField: "user",
                    foreignField: "_id",
                    as: "userInfo"
                }
            },
            {
                $project: {
                    restaurant: 1,
                    rating: 1,
                    text: 1,
                    createdAt: 1,
                    status: 1,
                    userName: 1,
                    user: { $arrayElemAt: ["$userInfo", 0] }
                }
            },
            {
                $group: {
                    _id: "$restaurant",
                    reviews: {
                        $push: {
                            _id: "$_id",
                            displayName: { $ifNull: ["$user.username", "$userName"] },
                            rating: "$rating",
                            text: "$text",
                            createdAt: "$createdAt",
                            status: "$status"
                        }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $lookup: {
                    from: "restaurants",
                    localField: "_id",
                    foreignField: "_id",
                    as: "restaurantInfo"
                }
            },
            { $unwind: "$restaurantInfo" },
            {
                $project: {
                    _id: 1,
                    restaurantName: "$restaurantInfo.name",
                    reviews: 1,
                    count: 1
                }
            },
            { $sort: { restaurantName: 1 } }
        ]);

        res.json(grouped);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.toggleReviewStatus = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) return res.status(404).json({ message: 'Review not found' });

        review.status = review.status === 'hidden' ? 'approved' : 'hidden';
        await review.save();

        res.json({ message: `Review ${review.status}`, review });
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.deleteReview = async (req, res) => {
    try {
        await Review.findByIdAndDelete(req.params.id);
        res.json({ message: 'Review deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.forceSeed = async (req, res) => {
    try {
        console.log("TRIGGERING ACTUAL CSV IMPORT via Admin API...");
        const fs = require('fs');
        const path = require('path');

        const baseDir = path.join(__dirname, '../../../dataset_csvs/dataset_csvs');
        const filePath = path.join(baseDir, 'restaurants.csv');

        if (!fs.existsSync(filePath)) {
            return res.status(500).json({ message: "CSV file not found at " + filePath });
        }

        const content = fs.readFileSync(filePath, 'utf8');
        const lines = content.split(/\r?\n/).filter(l => l.trim().length > 0);
        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
        const restaurants = [];

        for (let i = 1; i < lines.length; i++) {
            const row = [];
            let inQuote = false;
            let current = '';
            const line = lines[i];

            for (let j = 0; j < line.length; j++) {
                const char = line[j];
                if (char === '"') inQuote = !inQuote;
                else if (char === ',' && !inQuote) {
                    row.push(current.trim());
                    current = '';
                } else current += char;
            }
            row.push(current.trim());

            if (row.length === headers.length) {
                const obj = {};
                headers.forEach((h, idx) => obj[h] = row[idx].replace(/^"|"$/g, ''));
                restaurants.push(obj);
            }
        }

        if (restaurants.length === 0) {
            return res.status(500).json({ message: "No data parsed from CSV" });
        }

        const docs = restaurants.map((r, idx) => {
            const id = r.id || r.restaurantid || `rest_${idx}`;
            return {
                restaurantId: id,
                name: r.name || "Unnamed Restaurant",
                address: r.address || "No Address",
                rating: parseFloat(r.rating) || 0,
                reviews: parseInt(r.reviews) || 0,
                location: {
                    type: 'Point',
                    coordinates: [parseFloat(r.lng) || 0, parseFloat(r.lat) || 0]
                },
                placeId: r.place_id || r.placeid || `place_${id}`,
                imageUrl: r.image ? (r.image.startsWith('http') ? r.image : `/${r.image}`) : "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&q=80",
                isActive: true
            };
        });

        await Restaurant.deleteMany({});
        const inserted = await Restaurant.insertMany(docs);

        console.log(`Successfully imported ${inserted.length} restaurants from CSV.`);
        res.json({ success: true, count: inserted.length, first: inserted[0]?.name });
    } catch (err) {
        console.error("Import API Error:", err);
        res.status(500).json({ message: 'Seeding failed', error: err.message });
    }
};

exports.seedDummyReviews = async (req, res) => {
    try {
        const Restaurant = require('../models/Restaurant');
        const Review = require('../models/Review');
        const restaurants = await Restaurant.find({}, '_id name');

        const firstNames = ["Ayesha", "Bilal", "Sara", "Usman", "Fatima", "Hamza", "Zainab", "Omar", "Hina", "Mustafa", "Sanaa", "Waqas", "Ali", "Zia", "Kiran", "Saad", "Maria", "Raza", "Nida", "Fahad", "Saba", "Junaid", "Esha", "Tahir", "Rabia", "Asad", "Khadija", "Imran", "Amna", "Babar"];
        const lastNames = ["Malik", "Khan", "Ahmed", "Raza", "Zafar", "Sheikh", "Qureishi", "Jameel", "Farooq", "Tahir", "Mansoor", "Siddiqui", "Lodhi", "Abbas", "Baig", "Iqbal", "Shah", "Memon", "Butt", "Javed"];

        const TEXT_POOLS = [
            "Absolutely love the spices here. The Karahi is authentic!",
            "Great ambiance and very friendly staff. Good for families.",
            "Hidden gem in Karachi! The flavors are spot on.",
            "Decent food, but the wait time was a bit long.",
            "Best value for money. Large portions.",
            "Average experience. Food was okay, service was slow.",
            "Superb quality. Everything was fresh and hot.",
            "Modern vibe and tasty food. Will visit again.",
            "The dessert was the highlight of the night. So good!",
            "Solid 4 stars. Very clean and hygienic.",
            "Incredible experience overall. Highly recommended!",
            "Good variety on the menu. Something for everyone.",
            "The steak was cooked to perfection. 10/10",
            "Atmosphere is amazing, perfect for a date night.",
            "Best Zinger in town, hands down.",
            "Service was incredibly fast, even on a busy weekend.",
            "The staff was very attentive and professional.",
            "Presentation of food was excellent. Loved the plating.",
            "A bit overpriced compared to other places nearby.",
            "The portions were a bit small, but the taste was great.",
            "I've been here 5 times and it never disappoints.",
            "The seating area is very comfortable and clean.",
            "They need to improve their parking space.",
            "Best place for traditional breakfast in Karachi.",
            "Highly recommend their signature platter.",
            "The coffee was rich and smooth. Perfect afternoon spot.",
            "Everything was perfect from the appetizers to the dessert.",
            "Will definitely come back with my friends next week.",
            "The location is great with a nice view.",
            "Great selection of mocktails. Very refreshing."
        ];

        await Review.deleteMany({});

        let allReviews = [];
        const updates = [];

        for (const r of restaurants) {
            const num = Math.floor(Math.random() * 8) + 8; // Random 8-15 reviews per restaurant
            let sum = 0;
            for (let i = 0; i < num; i++) {
                const rat = Math.floor(Math.random() * 3) + 3; // Random 3-5 rating
                sum += rat;

                const fName = firstNames[Math.floor(Math.random() * firstNames.length)];
                const lName = lastNames[Math.floor(Math.random() * lastNames.length)];

                allReviews.push({
                    restaurant: r._id,
                    userName: `${fName} ${lName}`,
                    rating: rat,
                    text: TEXT_POOLS[Math.floor(Math.random() * TEXT_POOLS.length)],
                    status: 'approved',
                    createdAt: new Date(Date.now() - Math.floor(Math.random() * 86400000 * 60)) // Last 60 days
                });
            }
            updates.push({
                updateOne: {
                    filter: { _id: r._id },
                    update: { rating: parseFloat((sum / num).toFixed(1)), reviews: num }
                }
            });

            if (allReviews.length > 500) {
                await Review.insertMany(allReviews);
                allReviews = [];
            }
        }
        if (allReviews.length > 0) await Review.insertMany(allReviews);
        await Restaurant.bulkWrite(updates);

        res.json({ success: true, message: `Seeded ${restaurants.length} restaurants with unique, random reviews.` });
    } catch (err) { res.status(500).json({ error: err.message }); }
};
