require('dotenv').config();
const app = require('./src/app');
const mongoose = require('mongoose');

const PORT = process.env.PORT || 5000;

async function startServer() {
  let mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/taskmanager';

  try {
    // Try the configured/default URI first
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 });
    console.log(`✅ MongoDB connected: ${mongoose.connection.host}`);
  } catch (_err) {
    // Fallback: spin up an in-memory MongoDB (no install required)
    console.log('⚠️  Local MongoDB not found — starting in-memory MongoDB...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mongod = await MongoMemoryServer.create();
    mongoUri = mongod.getUri();
    await mongoose.connect(mongoUri);
    console.log(`✅ In-memory MongoDB started at: ${mongoUri}`);
    console.log('   ℹ️  Data resets on server restart (dev mode only)');
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📚 Swagger docs  → http://localhost:${PORT}/api/v1/docs`);
    console.log(`❤️  Health check → http://localhost:${PORT}/api/v1/health`);
  });
}

startServer();
