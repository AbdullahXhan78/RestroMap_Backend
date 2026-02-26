const { MongoClient } = require('mongodb');
require('dotenv').config();

async function test() {
    const uri = process.env.MONGODB_URI;
    console.log('URI:', uri.split('@')[1]); // Log part of it for security
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    try {
        console.log('Connecting with MongoClient...');
        await client.connect();
        console.log('Connected successfully!');
        const dbs = await client.db().admin().listDatabases();
        console.log('Databases:', dbs.databases.map(d => d.name));
    } catch (err) {
        console.error('Connection failed:', err.message);
    } finally {
        await client.close();
    }
}
test();
