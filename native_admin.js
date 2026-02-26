const { MongoClient } = require('mongodb');
require('dotenv').config();
const bcrypt = require('bcryptjs');

async function run() {
    const uri = process.env.MONGODB_URI;
    console.log('Connecting to:', uri);
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log('Connected.');
        const db = client.db('restromap');
        const users = db.collection('users');

        const email = 'admin@admin.com';
        const password = 'admin';
        const hash = await bcrypt.hash(password, 10);

        const result = await users.updateOne(
            { email },
            {
                $set: {
                    email,
                    password: hash,
                    role: 'admin',
                    username: 'superadmin',
                    status: 'active',
                    provider: 'local',
                    createdAt: new Date()
                }
            },
            { upsert: true }
        );

        console.log('Admin upsert result:', result);

        const all = await users.find({}).toArray();
        console.log('Total users:', all.length);
        all.forEach(u => console.log(`- ${u.email} (${u.role})`));

    } catch (err) {
        console.error('ERROR:', err);
    } finally {
        await client.close();
        process.exit(0);
    }
}

run();
