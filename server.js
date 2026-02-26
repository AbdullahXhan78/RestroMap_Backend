require('dotenv').config(); // RESTART AT 02:59

const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    console.log('Connecting to MongoDB...');
    connectDB();
    console.log('Node Server initializing...');

    app.listen(PORT, async () => {
      console.log(`🚀 Server running on port ${PORT}`);

      // Auto-ensure admin user exists
      try {
        const User = require('./src/models/User');
        const bcrypt = require('bcryptjs');
        const adminEmail = 'admin@admin.com';
        let admin = await User.findOne({ email: adminEmail });
        if (!admin) {
          const hashedPassword = await bcrypt.hash('admin', 10);
          await User.create({
            username: 'admin',
            email: adminEmail,
            password: hashedPassword,
            role: 'admin',
            status: 'active',
            provider: 'local'
          });
          console.log('✅ Default admin account created: admin@admin.com / admin');
        } else if (admin.role !== 'admin') {
          admin.role = 'admin';
          await admin.save();
          console.log('✅ Updated existing admin@admin.com to admin role');
        }
      } catch (e) {
        console.error('❌ Failed to ensure admin user:', e.message);
      }

      // FORCED MENU SEEDING ON STARTUP
      try {
        const Restaurant = require('./src/models/Restaurant');
        const Menu = require('./src/models/Menu');
        const count = await Menu.countDocuments();
        if (count < 10) {
          console.log('🏗️ Seeding missing menus...');
          const restaurants = await Restaurant.find().limit(20);
          const menuDocs = restaurants.map(r => ({
            restaurant: r._id,
            categories: [
              {
                name: "Chef's Specials",
                items: [
                  { name: "Signature Dish", price: 1250, category: "Mains", description: "Our most popular item." },
                  { name: "Garden Salad", price: 450, category: "Starters", description: "Fresh greens." }
                ]
              }
            ]
          }));
          await Menu.deleteMany({});
          await Menu.insertMany(menuDocs);
          console.log('✅ 20 Menus seeded successfully!');
        } else {
          console.log(`✅ Database already has ${count} menus.`);
        }
      } catch (menuErr) {
        console.error('❌ Menu seeding failed:', menuErr.message);
      }
    });
  } catch (err) {
    console.error('Startup error:', err);
    process.exit(1);
  }
})();
