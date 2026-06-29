const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

async function diagnose() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected');
        console.log('📦 Current DB name:', mongoose.connection.name);
        console.log('📊 Current product count:', await mongoose.connection.db.collection('products').countDocuments());

        const allProducts = await mongoose.connection.db.collection('products').find({}).limit(15).toArray();
        console.log('\n📝 First 15 products in DB:');
        allProducts.forEach((p, i) => console.log(`   ${i + 1}. ${p.name} (stock: ${p.stock})`));

        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
}
diagnose();
