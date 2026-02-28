const mongoose = require('mongoose');

const connectMongo = async () => {
    try {
        const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/ciphersqlstudio';
        await mongoose.connect(uri);
        console.log('[MongoDB] Connected successfully');
    } catch (err) {
        console.error('[MongoDB] Connection failed:', err.message);
        process.exit(1);
    }
};

module.exports = connectMongo;
