import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

const router = express.Router();
const SECRET_KEY = process.env.JWT_SECRET || 'super_secret_institutional_key';

// REGISTER
router.post('/register', async (req, res) => {
    try {
        const { username, password, fullName } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const user = await User.create({
            username,
            password: hashedPassword,
            fullName
        });

        res.status(201).json({ message: 'Teacher created successfully', userId: user.id });
    } catch (error) {
        res.status(500).json({ error: 'Error creating user', details: error.message });
    }
});

// LOGIN
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        console.log('Login attempt for user:', username);
        
        const user = await User.findOne({ where: { username } });

        if (!user) {
            console.log('Login failed: User not found -', username);
            return res.status(401).json({ error: 'User not found' });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            console.log('Login failed: Invalid password for -', username);
            return res.status(401).json({ error: 'Invalid password' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role }, 
            SECRET_KEY, 
            { expiresIn: '24h' }
        );

        console.log('Login success for user:', username);

        res.json({ 
            token, 
            id: user.id, 
            username: user.username, 
            fullName: user.fullName 
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed due to server error' });
    }
});

export default router;