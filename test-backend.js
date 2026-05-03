import http from 'http';

// Test root endpoint
const optionsRoot = {
    hostname: 'localhost',
    port: 5000,
    path: '/',
    method: 'GET'
};

const reqRoot = http.request(optionsRoot, (res) => {
    console.log(`ROOT STATUS: ${res.statusCode}`);
    res.setEncoding('utf8');
    res.on('data', (chunk) => {
        console.log(`ROOT BODY: ${chunk}`);
    });
});

reqRoot.on('error', (e) => {
    console.error(`ROOT ERROR: ${e.message}`);
});

reqRoot.end();

// Test Signup endpoint
const postData = JSON.stringify({
    nom: 'Test',
    prenom: 'User',
    email: 'test' + Date.now() + '@example.com',
    password: 'password123'
});

const optionsSignup = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/signup',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
    }
};

const reqSignup = http.request(optionsSignup, (res) => {
    console.log(`SIGNUP STATUS: ${res.statusCode}`);
    res.setEncoding('utf8');
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    res.on('end', () => {
        console.log(`SIGNUP BODY: ${data}`);
    });
});

reqSignup.on('error', (e) => {
    console.error(`SIGNUP ERROR: ${e.message}`);
});

reqSignup.write(postData);
reqSignup.end();
