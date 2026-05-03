import axios from 'axios';

async function testUpdate() {
    try {
        console.log('Attempting to login...');
        // 1. Login to get token
        const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
            email: 'mecherguimahdi1@gmail.com',
            password: 'password123'      // Trying a common password, if this fails I'll create a new user
        });

        const token = loginRes.data.token;
        console.log('Login successful. Token received.');

        // 2. Try to update profile
        console.log('Attempting to update profile...');
        const updateRes = await axios.put('http://localhost:5000/api/auth/profile', {
            nom: 'UpdatedName',
            prenom: 'UpdatedSurname'
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Update response:', updateRes.data);
    } catch (error) {
        if (error.response) {
            console.error('Test failed with status:', error.response.status);
            console.error('Error data:', error.response.data);
        } else {
            console.error('Test failed with error:', error.message);
        }
    }
}

testUpdate();
