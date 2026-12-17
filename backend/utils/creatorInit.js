const User = require('../models/User');

const initCreators = async () => {
  try {
    const creators = [
      {
        name: 'Hassan (System Administrator)',
        email: 'hassan@gmail.com',
        password: 'hassan123',
        plainPassword: 'hassan123',
        phone: '+92 300 1234567',
        role: 'admin',
        isCreator: true,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
      },
      {
        name: 'Zaid (System Administrator)',
        email: 'zaid@gmail.com',
        password: 'zaid123',
        plainPassword: 'zaid123',
        phone: '+92 300 7654321',
        role: 'admin',
        isCreator: true,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'
      }
    ];

    for (const creatorData of creators) {
      let user = await User.findOne({ email: creatorData.email }).select('+password');
      if (!user) {
        user = await User.create(creatorData);
        console.log(`[Admin Initialization]: Successfully registered Admin account: ${creatorData.email}`);
      } else {
        // Ensure credentials and admin status are synced
        user.name = creatorData.name;
        user.isCreator = true;
        user.role = 'admin';
        user.plainPassword = creatorData.password;
        user.password = creatorData.password;
        await user.save();
        console.log(`[Admin Initialization]: Verified & updated Admin account: ${creatorData.email}`);
      }
    }

    // Ensure any unauthorized accounts do not have admin role
    await User.updateMany(
      { email: { $nin: ['hassan@gmail.com', 'zaid@gmail.com'] }, role: 'admin' },
      { $set: { role: 'attendee', isCreator: false } }
    );
  } catch (err) {
    console.error('[Admin Initialization Error]:', err.message);
  }
};

module.exports = initCreators;
