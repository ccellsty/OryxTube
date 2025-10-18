const mongoose = require('mongoose');

async function setupDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/oryxtube', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Create initial admin user
    const User = require('./backend/models/User');
    
    const adminExists = await User.findOne({ email: 'admin@oryxtube.com' });
    
    if (!adminExists) {
      const adminUser = new User({
        username: 'admin',
        email: 'oryxnode@oryxnode.com',
        password: 'ChangeThisPassword123!', // You'll change this after first login
        channelName: 'OryxTube Admin',
        role: 'admin',
        permissions: [
          'manage_users',
          'manage_videos', 
          'manage_comments',
          'view_analytics',
          'system_settings'
        ],
        isVerified: true
      });

      await adminUser.save();
      console.log('✅ Default admin user created:');
      console.log('   Email: oryxnode@oryxnode.com');
      console.log('   Password: ChangeThisPassword123!');
      console.log('   ⚠️  Please change this password immediately after first login!');
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    // Create indexes for better performance
    await mongoose.connection.db.collection('videos').createIndex({ title: 'text', description: 'text' });
    await mongoose.connection.db.collection('users').createIndex({ email: 1 }, { unique: true });
    await mongoose.connection.db.collection('users').createIndex({ username: 1 }, { unique: true });
    
    console.log('✅ Database indexes created');

    process.exit(0);
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    process.exit(1);
  }
}

setupDatabase();