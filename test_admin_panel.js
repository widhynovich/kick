#!/usr/bin/env node

/**
 * TESTING SCRIPT - Admin Panel
 * 
 * Script ini membantu test functionality admin panel
 * Usage: node test_admin_panel.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const BASE_URL = 'http://localhost:3000';
const ADMIN_USER = 'admin';
const ADMIN_PASS = 'admin123';

let adminToken = null;

console.log(`
╔════════════════════════════════════════════════════════════════════╗
║       ADMIN PANEL - TESTING SCRIPT                                ║
╚════════════════════════════════════════════════════════════════════╝

Base URL: ${BASE_URL}
Admin User: ${ADMIN_USER}
Admin Pass: ${ADMIN_PASS}

`);

// Helper function untuk HTTP requests
function makeRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

// Test 1: Check admin panel loads
async function testAdminPanelLoads() {
  console.log('TEST 1: Check admin panel loads...');
  try {
    const response = await makeRequest('GET', '/admin');
    if (response.status === 200) {
      console.log('✅ Admin panel loads successfully');
      return true;
    } else {
      console.log(`❌ Admin panel returned status ${response.status}`);
      return false;
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
    return false;
  }
}

// Test 2: Login admin
async function testAdminLogin() {
  console.log('\nTEST 2: Admin login...');
  try {
    const response = await makeRequest('POST', '/admin/login', {
      username: ADMIN_USER,
      password: ADMIN_PASS
    });

    if (response.data.success) {
      adminToken = response.data.token;
      console.log('✅ Login successful');
      console.log(`   Token: ${adminToken.substring(0, 20)}...`);
      return true;
    } else {
      console.log(`❌ Login failed: ${response.data.message}`);
      return false;
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
    return false;
  }
}

// Test 3: Get current logo info
async function testGetLogoInfo() {
  console.log('\nTEST 3: Get current logo info...');
  try {
    const response = await makeRequest('GET', '/get-lobby-logo');
    if (response.data.success) {
      console.log('✅ Got logo info');
      console.log(`   Logo URL: ${response.data.logoUrl}`);
      console.log(`   Logo Name: ${response.data.logoName}`);
      console.log(`   Last Updated: ${response.data.lastUpdated}`);
      return true;
    } else {
      console.log(`❌ Failed to get logo info: ${response.data.message}`);
      return false;
    }
  } catch (err) {
    console.log(`❌ Error: ${err.message}`);
    return false;
  }
}

// Test 4: Check logo directory exists
function testLogoDirectoryExists() {
  console.log('\nTEST 4: Check lobby_logo directory...');
  const logoDir = path.join(__dirname, 'lobby_logo');
  if (fs.existsSync(logoDir)) {
    console.log('✅ lobby_logo directory exists');
    const files = fs.readdirSync(logoDir);
    console.log(`   Files: ${files.join(', ') || 'empty'}`);
    return true;
  } else {
    console.log('❌ lobby_logo directory not found');
    return false;
  }
}

// Test 5: Check metadata file
function testMetadataFile() {
  console.log('\nTEST 5: Check metadata file...');
  const metadataPath = path.join(__dirname, 'lobby_logo', 'metadata.json');
  if (fs.existsSync(metadataPath)) {
    try {
      const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'));
      console.log('✅ Metadata file exists');
      console.log(`   Content: ${JSON.stringify(metadata, null, 2)}`);
      return true;
    } catch (err) {
      console.log(`❌ Error reading metadata: ${err.message}`);
      return false;
    }
  } else {
    console.log('ℹ️  Metadata file not yet created (will be created on first upload)');
    return true;
  }
}

// Test 6: Verify routes are accessible
async function testRoutesAccessible() {
  console.log('\nTEST 6: Verify routes accessible...');
  const routes = [
    { method: 'GET', path: '/admin', name: 'Admin Panel' },
    { method: 'GET', path: '/get-lobby-logo', name: 'Get Logo Info' }
  ];

  let allGood = true;
  for (const route of routes) {
    try {
      const response = await makeRequest(route.method, route.path);
      if (response.status < 500) {
        console.log(`✅ ${route.name} (${route.method} ${route.path})`);
      } else {
        console.log(`❌ ${route.name} - Status ${response.status}`);
        allGood = false;
      }
    } catch (err) {
      console.log(`❌ ${route.name} - ${err.message}`);
      allGood = false;
    }
  }
  return allGood;
}

// Test 7: Verify files exist
function testFilesExist() {
  console.log('\nTEST 7: Verify required files...');
  const files = [
    { name: 'admin.html', path: path.join(__dirname, 'admin.html') },
    { name: 'server.js', path: path.join(__dirname, 'server.js') },
    { name: 'lobby.html', path: path.join(__dirname, 'lobby.html') }
  ];

  let allGood = true;
  for (const file of files) {
    if (fs.existsSync(file.path)) {
      console.log(`✅ ${file.name} exists`);
    } else {
      console.log(`❌ ${file.name} not found`);
      allGood = false;
    }
  }
  return allGood;
}

// Run all tests
async function runAllTests() {
  console.log(`
╔════════════════════════════════════════════════════════════════════╗
║                    RUNNING TESTS                                    ║
╚════════════════════════════════════════════════════════════════════╝
`);

  const results = {
    'Files Exist': testFilesExist(),
    'Logo Directory': testLogoDirectoryExists(),
    'Metadata File': testMetadataFile(),
    'Routes Accessible': await testRoutesAccessible(),
    'Admin Panel Loads': await testAdminPanelLoads(),
    'Admin Login': await testAdminLogin(),
    'Get Logo Info': await testGetLogoInfo()
  };

  console.log(`
╔════════════════════════════════════════════════════════════════════╗
║                    TEST RESULTS                                     ║
╚════════════════════════════════════════════════════════════════════╝
`);

  let passed = 0;
  let total = Object.keys(results).length;

  for (const [test, result] of Object.entries(results)) {
    const status = result ? '✅' : '❌';
    console.log(`${status} ${test}`);
    if (result) passed++;
  }

  console.log(`
Pass Rate: ${passed}/${total} (${Math.round(passed/total*100)}%)
${passed === total ? '✨ All tests passed!' : '⚠️  Some tests failed'}

`);

  if (passed < total) {
    console.log(`
NEXT STEPS:
1. Make sure server is running: npm start
2. Check all required files exist
3. Verify /lobby_logo directory permissions
4. Check console logs for any errors
5. Try running tests again
`);
  }
}

// Run tests
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = { makeRequest, adminToken };
