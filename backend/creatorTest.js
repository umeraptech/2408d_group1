require('dotenv').config();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('./models/User');

async function testCreator() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eventsphere');
  console.log('--- TESTING CREATOR ACCOUNTS AND CREDENTIALS ---');

  // 1. Verify Hassan
  const hassan = await User.findOne({ email: 'hassan@gmail.com' }).select('+password');
  if (!hassan) throw new Error('Hassan account not found!');
  const hassanMatch = await hassan.comparePassword('hassan786');
  if (!hassanMatch) throw new Error('Hassan password comparison failed!');
  console.log(`[PASS] Hassan verified: ${hassan.name}, isCreator: ${hassan.isCreator}, plainPassword: ${hassan.plainPassword}`);

  // 2. Verify Zaid
  const zaid = await User.findOne({ email: 'zaid@gmail.com' }).select('+password');
  if (!zaid) throw new Error('Zaid account not found!');
  const zaidMatch = await zaid.comparePassword('zaid786');
  if (!zaidMatch) throw new Error('Zaid password comparison failed!');
  console.log(`[PASS] Zaid verified: ${zaid.name}, isCreator: ${zaid.isCreator}, plainPassword: ${zaid.plainPassword}`);

  // 3. Verify plainPassword stored for other users
  const usersWithPlainPass = await User.find({ plainPassword: { $ne: '' } });
  console.log(`[PASS] Total users with plain credentials viewable by Creators: ${usersWithPlainPass.length}`);

  console.log('--- ALL CREATOR AUTH CHECKS PASSED ---');
  process.exit(0);
}

testCreator().catch(err => {
  console.error('Creator test error:', err);
  process.exit(1);
});
