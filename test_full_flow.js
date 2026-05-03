import axios from 'axios';

async function createAndTestUser() {
    const testUser = {
        nom: 'Test',
        prenom: 'User',
        email: `testuser_${Date.now()}@example.com`,
        password: 'password123'
    };

    try {
        console.log('1. Creating new user...');
        const signupRes = await axios.post('http://localhost:5000/api/auth/signup', testUser);
        console.log('Signup successful. Token:', signupRes.data.token);
        const token = signupRes.data.token;

        // 2. Try to update profile
        console.log('2. Attempting to update profile...');
        const updateRes = await axios.put('http://localhost:5000/api/auth/profile', {
            nom: 'UpdatedName',
            prenom: 'UpdatedSurname',
            email: testUser.email // Keep email same
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Update response:', updateRes.data);

        // 3. Try partial update (only name)
        console.log('3. Attempting partial update...');
        const partialUpdateRes = await axios.put('http://localhost:5000/api/auth/profile', {
            nom: 'PartiallyUpdatedName'
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Partial update response:', partialUpdateRes.data);

    } catch (error) {
        if (error.response) {
            console.error('Test failed with status:', error.response.status);
            console.error('Error data:', error.response.data);
        } else {
            console.error('Test failed with error:', error.message);
        }
    }
}

createAndTestUser();
