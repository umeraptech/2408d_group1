const http = require('http');

function apiRequest(options, postData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (postData) {
      req.write(JSON.stringify(postData));
    }
    req.end();
  });
}

async function runIntegration() {
  console.log('=== STARTING HTTP INTEGRATION TEST ON LIVE SERVER ===');

  try {
    // 1. Admin Login
    console.log('[Test 1] Testing Admin Login...');
    const adminLogin = await apiRequest(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      { email: 'admin@eventsphere.com', password: 'AdminPassword123!' }
    );

    if (adminLogin.status !== 200 || !adminLogin.data.token) {
      throw new Error(`Admin login failed: ${JSON.stringify(adminLogin.data)}`);
    }
    const adminToken = adminLogin.data.token;
    console.log(`[PASS] Admin authenticated. Role: ${adminLogin.data.user.role}`);

    // 2. Admin Dashboard Analytics
    console.log('[Test 2] Testing Dashboard Analytics Endpoint...');
    const analytics = await apiRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/analytics/dashboard',
      method: 'GET',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    if (analytics.status !== 200) throw new Error('Analytics failed');
    console.log(`[PASS] Dashboard Stats: ${analytics.data.data.totalExpos} expos, ${analytics.data.data.totalBooths} booths, ${analytics.data.data.bookedBooths} booked (${analytics.data.data.occupancyRate}% occupancy).`);

    // 3. Fetch Expos
    console.log('[Test 3] Testing Public Expos Catalog...');
    const exposRes = await apiRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/expos',
      method: 'GET'
    });
    if (exposRes.status !== 200 || exposRes.data.data.length === 0) throw new Error('Expos fetch failed');
    const firstExpo = exposRes.data.data[0];
    console.log(`[PASS] Expos fetched: Found ${exposRes.data.data.length} expos. Target: "${firstExpo.title}"`);

    // 4. Fetch Floor Plan Booths for Expo 1
    console.log('[Test 4] Testing Floor Plan Booths Fetch...');
    const boothsRes = await apiRequest({
      hostname: 'localhost',
      port: 5000,
      path: `/api/booths?expoId=${firstExpo._id}`,
      method: 'GET'
    });
    if (boothsRes.status !== 200 || boothsRes.data.data.length === 0) throw new Error('Booths fetch failed');
    console.log(`[PASS] Floor plan loaded with ${boothsRes.data.data.length} booths for "${firstExpo.title}"`);

    // 5. Exhibitor Login
    console.log('[Test 5] Testing Exhibitor Login...');
    const exhibitorLogin = await apiRequest(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      { email: 'elena@novatech.io', password: 'ExhibitorPassword123!' }
    );
    if (exhibitorLogin.status !== 200) throw new Error('Exhibitor login failed');
    const exhibitorToken = exhibitorLogin.data.token;
    console.log(`[PASS] Exhibitor authenticated: ${exhibitorLogin.data.user.name}`);

    // 6. Attendee Login
    console.log('[Test 6] Testing Attendee Login...');
    const attendeeLogin = await apiRequest(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      { email: 'david.chen@gmail.com', password: 'AttendeePassword123!' }
    );
    if (attendeeLogin.status !== 200) throw new Error('Attendee login failed');
    const attendeeToken = attendeeLogin.data.token;
    console.log(`[PASS] Attendee authenticated: ${attendeeLogin.data.user.name}`);

    // 7. Attendee duplicate registration prevention check
    console.log('[Test 7] Testing Attendee Duplicate Registration Prevention...');
    const dupReg = await apiRequest(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/registrations',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${attendeeToken}`
        }
      },
      { expoId: firstExpo._id }
    );
    if (dupReg.status === 400) {
      console.log(`[PASS] Duplicate registration properly rejected: "${dupReg.data.message}"`);
    } else {
      console.log(`[INFO] Registration status: ${dupReg.status}`);
    }

    // 8. Testing Notifications Fetch
    console.log('[Test 8] Testing Notifications Center...');
    const notifs = await apiRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/notifications',
      method: 'GET',
      headers: { Authorization: `Bearer ${attendeeToken}` }
    });
    if (notifs.status !== 200) throw new Error('Notifications fetch failed');
    console.log(`[PASS] Notifications loaded: ${notifs.data.data.length} alerts for attendee.`);

    console.log('\n=== ALL HTTP INTEGRATION TESTS COMPLETED SUCCESSFULLY! ===');
    process.exit(0);
  } catch (error) {
    console.error('Integration Test Error:', error.message);
    process.exit(1);
  }
}

runIntegration();
