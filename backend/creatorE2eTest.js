require('dotenv').config();
const http = require('http');
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const User = require('./models/User');
const Exhibitor = require('./models/Exhibitor');
const LoginLog = require('./models/LoginLog');
const Booth = require('./models/Booth');
const Expo = require('./models/Expo');
const BoothReservation = require('./models/BoothReservation');
const initCreators = require('./utils/creatorInit');

async function runE2e() {
  console.log('=== STARTING CREATOR PORTAL END-TO-END VERIFICATION ===\n');

  // Connect to DB and ensure creators initialized
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eventsphere');
  await initCreators();

  // Set up test express app with routes
  const app = express();
  app.use(express.json());
  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/creator', require('./routes/creatorRoutes'));

  const server = http.createServer(app);
  await new Promise(resolve => server.listen(5099, resolve));
  const baseUrl = 'http://localhost:5099';

  try {
    // 1. Test Hassan Login
    console.log('[Step 1] Authenticating Creator Hassan (hassan@gmail.com)...');
    const hassanLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'hassan@gmail.com', password: 'hassan786' })
    });
    const hassanData = await hassanLoginRes.json();
    if (!hassanData.success || !hassanData.token || !hassanData.user.isCreator) {
      throw new Error(`Hassan login failed: ${JSON.stringify(hassanData)}`);
    }
    console.log(`[PASS] Hassan authenticated successfully! Token generated. isCreator: ${hassanData.user.isCreator}`);

    // 2. Test Zaid Login
    console.log('\n[Step 2] Authenticating Creator Zaid (zaid@gmail.com)...');
    const zaidLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'zaid@gmail.com', password: 'zaid786' })
    });
    const zaidData = await zaidLoginRes.json();
    if (!zaidData.success || !zaidData.token || !zaidData.user.isCreator) {
      throw new Error(`Zaid login failed: ${JSON.stringify(zaidData)}`);
    }
    console.log(`[PASS] Zaid authenticated successfully! Token generated. isCreator: ${zaidData.user.isCreator}`);

    // 3. Test Unauthorized Access (Regular Attendee attempting creator endpoint)
    console.log('\n[Step 3] Testing Security Guard: Regular Attendee accessing Creator Hub...');
    const attendeeLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'david.chen@gmail.com', password: 'AttendeePassword123!' })
    });
    const attendeeData = await attendeeLoginRes.json();
    const blockedRes = await fetch(`${baseUrl}/api/creator/overview`, {
      headers: { Authorization: `Bearer ${attendeeData.token}` }
    });
    if (blockedRes.status !== 403) {
      throw new Error(`Security breach! Attendee was not blocked with 403. Status: ${blockedRes.status}`);
    }
    console.log('[PASS] Security Guard verified: Attendee blocked with 403 Forbidden!');

    // 4. Test Creator Overview
    console.log('\n[Step 4] Testing Creator Overview Metrics (/api/creator/overview)...');
    const overviewRes = await fetch(`${baseUrl}/api/creator/overview`, {
      headers: { Authorization: `Bearer ${hassanData.token}` }
    });
    const overviewData = await overviewRes.json();
    if (!overviewData.success || overviewData.data.totalUsers === undefined) {
      throw new Error('Creator overview fetch failed');
    }
    console.log(`[PASS] Creator Overview loaded: ${overviewData.data.totalUsers} users, ${overviewData.data.totalLogins} logins logged.`);

    // 5. Test Creator Users with Passwords
    console.log('\n[Step 5] Testing Creator Users List with Plain Passwords (/api/creator/users)...');
    const usersRes = await fetch(`${baseUrl}/api/creator/users`, {
      headers: { Authorization: `Bearer ${hassanData.token}` }
    });
    const usersData = await usersRes.json();
    if (!usersData.success || !Array.isArray(usersData.data)) {
      throw new Error('Creator users list failed');
    }
    console.log(`[PASS] Creator Users list returned ${usersData.data.length} users with credentials.`);
    const sampleUser = usersData.data.find(u => u.email === 'david.chen@gmail.com');
    console.log(`       Sample User David Chen Password: "${sampleUser.plainPassword}"`);

    // 6. Test Creator Logins Audit Trail
    console.log('\n[Step 6] Testing Creator Live Login Trail (/api/creator/logins)...');
    const loginsRes = await fetch(`${baseUrl}/api/creator/logins`, {
      headers: { Authorization: `Bearer ${hassanData.token}` }
    });
    const loginsData = await loginsRes.json();
    if (!loginsData.success || !Array.isArray(loginsData.data)) {
      throw new Error('Creator logins list failed');
    }
    console.log(`[PASS] Creator Login Logs returned ${loginsData.data.length} recorded session logins.`);

    // 7. Test New Registration Credential Capture
    console.log('\n[Step 7] Testing New Registration and Credential Capture...');
    const testRegEmail = `newuser_${Date.now()}@testeventsphere.com`;
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'New Registered Attendee',
        email: testRegEmail,
        password: 'SecretAttendeePass2026!',
        role: 'attendee',
        phone: '+1 555-999-1234'
      })
    });
    const regData = await regRes.json();
    if (!regData.success) throw new Error(`Registration failed: ${regData.message}`);

    // Verify creator can see this new user and their plain password
    const checkUsersRes = await fetch(`${baseUrl}/api/creator/users?search=${testRegEmail}`, {
      headers: { Authorization: `Bearer ${hassanData.token}` }
    });
    const checkUsersData = await checkUsersRes.json();
    const foundNewUser = checkUsersData.data.find(u => u.email === testRegEmail);
    if (!foundNewUser || foundNewUser.plainPassword !== 'SecretAttendeePass2026!') {
      throw new Error('New user password not captured in creator panel!');
    }
    console.log(`[PASS] New user registered. Creator panel correctly displays password: "${foundNewUser.plainPassword}"`);

    // Clean up test user
    await User.findByIdAndDelete(foundNewUser._id);
    console.log(`[PASS] Cleanup of test user complete.`);

    console.log('\n======================================================');
    console.log('ALL CREATOR HUB E2E VERIFICATIONS PASSED SUCCESSFULLY!');
    console.log('======================================================');
  } finally {
    server.close();
    process.exit(0);
  }
}

runE2e().catch(err => {
  console.error('\nE2E Test Failed:', err);
  process.exit(1);
});
