const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');

const signup = async (req, res) => {
    const { nom, prenom, email, password } = req.body;

    if (!nom || !prenom || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        // Check if user exists
        const [existingUsers] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existingUsers.length > 0) {
            return res.status(409).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert user
        const [result] = await db.query(
            'INSERT INTO users (nom, prenom, email, password) VALUES (?, ?, ?, ?)',
            [nom, prenom, email, hashedPassword]
        );

        // Create token
        const token = jwt.sign({ id: result.insertId }, process.env.JWT_SECRET, {
            expiresIn: '7d' // longer session for better UX
        });

        res.status(201).json({
            message: 'User created successfully',
            token,
            user: {
                id: result.insertId,
                nom,
                prenom,
                email
            }
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ message: 'Server error during signup', error: error.message });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        // Find user
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Create token
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
            expiresIn: '7d'
        });

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                nom: user.nom,
                prenom: user.prenom,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login' });
    }
};

const getMe = async (req, res) => {
    try {
        // req.user is set by auth middleware (to be created)
        const [users] = await db.query('SELECT id, nom, prenom, email FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(users[0]);
    } catch (error) {
        console.error('GetMe error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Current and new password are required' });
    }

    try {
        // Get user (req.user is set by authMiddleware)
        const [users] = await db.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        const user = users[0];

        // Check current password
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Incorrect current password' });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        // Update password
        await db.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);

        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        console.error('Change Password error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateProfile = async (req, res) => {
    const { nom, prenom, email } = req.body;

    try {
        // Only update fields that are provided
        const updates = [];
        const values = [];

        if (nom) {
            updates.push('nom = ?');
            values.push(nom);
        }
        if (prenom) {
            updates.push('prenom = ?');
            values.push(prenom);
        }
        if (email) {
            // check if email is taken by another user
            if (email !== req.user.email) {
                const [existingUsers] = await db.query('SELECT * FROM users WHERE email = ? AND id != ?', [email, req.user.id]);
                if (existingUsers.length > 0) {
                    return res.status(409).json({ message: 'Email already in use' });
                }
            }
            updates.push('email = ?');
            values.push(email);
        }

        if (updates.length === 0) {
            return res.json({ message: 'No changes provided' });
        }

        values.push(req.user.id);

        await db.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);

        // Fetch updated user to return
        const [updatedUser] = await db.query('SELECT id, nom, prenom, email FROM users WHERE id = ?', [req.user.id]);

        res.json({
            message: 'Profile updated successfully',
            user: updatedUser[0]
        });

    } catch (error) {
        console.error('Update Profile error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};


module.exports = {
    signup,
    login,
    getMe,
    changePassword,
    updateProfile
};
