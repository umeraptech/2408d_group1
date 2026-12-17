require('dotenv').config();
const http = require('http');
const express = require('express');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const { io: ClientIO } = require('../frontend/node_modules/socket.io-client');

const User = require('./models/User');
const Exhibitor = require('./models/Exhibitor');
const initCreators = require('./utils/creatorInit');
const { initSocket } = require('./socket');

async function testRealtime() {
  console.log('=== TESTING REAL-TIME REGISTRATION & LOGIN SOCKET UPDATES ===\n');

  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eventsphere');
  await initCreators();

  const app = express();
  app.use(express.json());
  const server = http.createServer(app);

  // Initialize socket on test server
  initSocket(server);

  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/creator', require('./routes/creatorRoutes'));

  await new Promise(resolve => server.listen(5098, resolve));
  const baseUrl = 'http://localhost:5098';

  // Create Socket.IO client simulating the Creator Master Panel
  const clientSocket = ClientIO(baseUrl, {
    transports: ['websocket', 'polling']
  });

  await new Promise((resolve) => clientSocket.on('connect', resolve));
  console.log('[PASS] Test Creator Client connected to Socket.IO engine.');

  let receivedUserEvent = null;
  let receivedCompanyEvent = null;
  let receivedLoginEvent = null;

  clientSocket.on('creator:user_registered', (userPayload) => {
    console.log(`[REAL-TIME EVENT]: Received "creator:user_registered" for ${userPayload.role}: ${userPayload.name} (${userPayload.email})`);
    if (userPayload.role === 'attendee') receivedUserEvent = userPayload;
    if (userPayload.role === 'exhibitor') receivedCompanyEvent = userPayload;
  });

  clientSocket.on('creator:login_activity', (logPayload) => {
    console.log(`[REAL-TIME EVENT]: Received "creator:login_activity" for: ${logPayload.email} (${logPayload.status})`);
    receivedLoginEvent = logPayload;
  });

  try {
    // 1. Register an Attendee directly
    const testAttendeeEmail = `rt_attendee_${Date.now()}@example.com`;
    console.log(`\n[Action 1] Registering Attendee directly (${testAttendeeEmail})...`);
    const res1 = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Realtime Attendee User',
        email: testAttendeeEmail,
        password: 'PassAttendee123!',
        role: 'attendee',
        phone: '+1 555-444-1111'
      })
    });
    const data1 = await res1.json();
    if (!data1.success) throw new Error('Attendee registration failed: ' + data1.message);

    // Wait for socket event
    await new Promise(r => setTimeout(r, 600));
    if (!receivedUserEvent || receivedUserEvent.email !== testAttendeeEmail) {
      throw new Error('Socket failed to deliver real-time user registration event!');
    }
    console.log(`[PASS] Verified Real-time Socket Event: Plain Password delivered = "${receivedUserEvent.plainPassword}"`);

    // 2. Register an Exhibitor Company directly
    const testExhibitorEmail = `rt_company_${Date.now()}@novatech-test.com`;
    console.log(`\n[Action 2] Registering Company / Exhibitor directly (${testExhibitorEmail})...`);
    const res2 = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Dr. Sarah Connor',
        email: testExhibitorEmail,
        password: 'PassCompany456!',
        role: 'exhibitor',
        companyName: 'Cyberdyne Advanced Dynamics',
        companyCategory: 'Technology & AI',
        website: 'https://cyberdyne.example.com',
        phone: '+1 555-888-9999'
      })
    });
    const data2 = await res2.json();
    if (!data2.success) throw new Error('Company registration failed: ' + data2.message);

    await new Promise(r => setTimeout(r, 600));
    if (!receivedCompanyEvent || receivedCompanyEvent.email !== testExhibitorEmail) {
      throw new Error('Socket failed to deliver real-time company registration event!');
    }
    console.log(`[PASS] Verified Real-time Company Event: Company Name = "${receivedCompanyEvent.company?.companyName}", Password = "${receivedCompanyEvent.plainPassword}"`);

    // 3. Test Creator Direct Input Login (Hassan & Zaid)
    console.log('\n[Action 3] Testing Direct Input Login for Creator Hassan & Zaid...');
    const hassanLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'hassan@gmail.com', password: 'hassan786' })
    });
    const hassanRes = await hassanLogin.json();
    if (!hassanRes.success || !hassanRes.user.isCreator) throw new Error('Hassan login failed');
    console.log('[PASS] Hassan logged in successfully via direct credentials.');

    const zaidLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'zaid@gmail.com', password: 'zaid786' })
    });
    const zaidRes = await zaidLogin.json();
    if (!zaidRes.success || !zaidRes.user.isCreator) throw new Error('Zaid login failed');
    console.log('[PASS] Zaid logged in successfully via direct credentials.');

    // Cleanup test users
    await User.deleteMany({ email: { $in: [testAttendeeEmail, testExhibitorEmail] } });
    await Exhibitor.deleteMany({ contactEmail: testExhibitorEmail });
    console.log('\n[Cleanup]: Test users and company profiles cleaned.');

    console.log('===========================================================');
    console.log('REAL-TIME SOCKET EVENT SYNCHRONIZATION TEST PASSED 100%!');
    console.log('===========================================================');
  } finally {
    clientSocket.disconnect();
    server.close();
    process.exit(0);
  }
}

testRealtime().catch(err => {
  console.error('Realtime test error:', err);
  process.exit(1);
});
