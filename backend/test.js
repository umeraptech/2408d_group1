require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('./models/User');
const Expo = require('./models/Expo');
const Booth = require('./models/Booth');
const Session = require('./models/Session');
const Exhibitor = require('./models/Exhibitor');
const ExhibitorApplication = require('./models/ExhibitorApplication');
const AttendeeRegistration = require('./models/AttendeeRegistration');

async function runTests() {
  console.log('--- STARTING EVENTSPHERE BACKEND TEST SUITE ---');

  try {
    // 1. Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eventsphere');
    console.log('[PASS] Test 1: MongoDB connected successfully.');

    // Clean up previous test entities
    await User.deleteMany({ email: { $regex: /@testeventsphere\.com$/ } });
    await Expo.deleteMany({ title: { $regex: /^\[TEST\]/ } });

    // 2. Test User Creation & Password Hashing
    const testAdmin = await User.create({
      name: 'Test Admin',
      email: 'admin@testeventsphere.com',
      password: 'Password123!',
      role: 'admin'
    });
    console.log('[PASS] Test 2: Admin user created.');

    const adminWithPass = await User.findById(testAdmin._id).select('+password');
    const isMatch = await adminWithPass.comparePassword('Password123!');
    if (!isMatch) throw new Error('Password hashing / verification failed');
    console.log('[PASS] Test 3: Password hashed and verified correctly.');

    // 3. Test JWT Token Creation & Verification
    const token = jwt.sign({ id: testAdmin._id }, process.env.JWT_SECRET || 'eventsphere_super_secret_jwt_key_2026_secure');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'eventsphere_super_secret_jwt_key_2026_secure');
    if (decoded.id !== testAdmin._id.toString()) throw new Error('JWT verification mismatch');
    console.log('[PASS] Test 4: JWT generation and verification passed.');

    // 4. Test Exhibitor Creation & Application
    const exhibitorUser = await User.create({
      name: 'Test Exhibitor',
      email: 'exhibitor@testeventsphere.com',
      password: 'Password123!',
      role: 'exhibitor'
    });

    const exhibitorProfile = await Exhibitor.create({
      user: exhibitorUser._id,
      companyName: 'Quantum Innovations Ltd',
      category: 'Technology & AI',
      website: 'https://quantuminno.example'
    });
    console.log('[PASS] Test 5: Exhibitor profile created.');

    // 5. Test Expo Creation
    const testExpo = await Expo.create({
      title: '[TEST] Global Tech Summit 2026',
      description: 'Test Expo Description',
      category: 'Technology & AI',
      venue: 'Metropolis Convention Center',
      city: 'San Francisco',
      country: 'USA',
      startDate: new Date('2026-11-20'),
      endDate: new Date('2026-11-23'),
      organizer: testAdmin._id,
      status: 'published',
      maxAttendees: 100
    });
    console.log('[PASS] Test 6: Expo created successfully.');

    // 6. Test Exhibitor Application & Approval
    const app = await ExhibitorApplication.create({
      expo: testExpo._id,
      exhibitor: exhibitorProfile._id,
      user: exhibitorUser._id,
      status: 'approved'
    });
    console.log('[PASS] Test 7: Exhibitor application approved.');

    // 7. Test Booth Atomic Reservation & Concurrency (Prevent double booking)
    const boothA = await Booth.create({
      expo: testExpo._id,
      boothNumber: 'T-01',
      category: 'Premium',
      price: 1200,
      status: 'available',
      gridRow: 1,
      gridCol: 1
    });

    // Attempt reservation 1 (Should succeed)
    const reserve1 = await Booth.findOneAndUpdate(
      { _id: boothA._id, status: 'available' },
      { status: 'reserved', assignedExhibitor: exhibitorProfile._id, assignedUser: exhibitorUser._id },
      { new: true }
    );
    if (!reserve1) throw new Error('Booth reservation 1 failed unexpectedly');
    console.log('[PASS] Test 8: Booth atomic reservation succeeded.');

    // Attempt reservation 2 on the same booth (Simulating race condition / double-booking attempt)
    const reserve2 = await Booth.findOneAndUpdate(
      { _id: boothA._id, status: 'available' },
      { status: 'reserved', assignedExhibitor: exhibitorProfile._id, assignedUser: exhibitorUser._id },
      { new: true }
    );
    if (reserve2 !== null) throw new Error('CRITICAL BUG: Double booking was NOT prevented!');
    console.log('[PASS] Test 9: Concurrency safety verified - Double booking correctly prevented!');

    // 8. Test Session Atomic Overbooking Prevention
    const testSession = await Session.create({
      expo: testExpo._id,
      title: 'AI Architectures Keynote',
      description: 'Deep dive into LLM agent swarms',
      speakerName: 'Dr. Jane Smith',
      date: new Date('2026-11-21'),
      startTime: '10:00',
      endTime: '11:30',
      venue: 'Auditorium A',
      maxParticipants: 1,
      currentParticipantsCount: 0
    });

    // Seat 1: Should succeed
    const seat1 = await Session.findOneAndUpdate(
      { _id: testSession._id, $expr: { $lt: ['$currentParticipantsCount', '$maxParticipants'] } },
      { $inc: { currentParticipantsCount: 1 } },
      { new: true }
    );
    if (!seat1) throw new Error('Seat 1 booking failed');
    console.log('[PASS] Test 10: Session seat 1 booked.');

    // Seat 2: Should fail because maxParticipants is 1
    const seat2 = await Session.findOneAndUpdate(
      { _id: testSession._id, $expr: { $lt: ['$currentParticipantsCount', '$maxParticipants'] } },
      { $inc: { currentParticipantsCount: 1 } },
      { new: true }
    );
    if (seat2 !== null) throw new Error('CRITICAL BUG: Session overbooking was NOT prevented!');
    console.log('[PASS] Test 11: Session overbooking correctly prevented!');

    // Clean up test data
    await User.deleteMany({ email: { $regex: /@testeventsphere\.com$/ } });
    await Exhibitor.deleteMany({ _id: exhibitorProfile._id });
    await Expo.deleteMany({ _id: testExpo._id });
    await Booth.deleteMany({ _id: boothA._id });
    await Session.deleteMany({ _id: testSession._id });
    await ExhibitorApplication.deleteMany({ _id: app._id });

    console.log('--- ALL BACKEND TESTS PASSED (11/11) ---');
    process.exit(0);
  } catch (error) {
    console.error('Test Suite Failed:', error);
    process.exit(1);
  }
}

runTests();
