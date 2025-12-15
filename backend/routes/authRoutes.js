import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_123';

// Register
router.post('/register', async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: 'User already exists' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ username, email, password: hashedPassword });
        await user.save();

        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, user: { id: user._id, username: user.username, email: user.email } });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Me (Verify Token)
router.get('/me', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token provided' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');
        res.json(user);
    } catch (err) {
        res.status(401).json({ message: 'Invalid token' });
    }
});

// Google Auth
import { OAuth2Client } from 'google-auth-library';
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

router.post('/google', async (req, res) => {
    const { token } = req.body;
    try {
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const { name, email, sub } = ticket.getPayload();

        let user = await User.findOne({ email });
        if (!user) {
            user = new User({ username: name, email, googleId: sub });
            await user.save();
        } else if (!user.googleId) {
            user.googleId = sub;
            await user.save();
        }

        const jwtToken = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token: jwtToken, user: { id: user._id, username: user.username, email: user.email } });
    } catch (err) {
        res.status(400).json({ message: 'Google Auth Failed' });
    }
});

// GitHub Auth
router.post('/github', async (req, res) => {
    const { code } = req.body;
    try {
        // 1. Exchange code for token
        const tokenParams = {
            client_id: process.env.GITHUB_CLIENT_ID,
            client_secret: process.env.GITHUB_CLIENT_SECRET,
            code,
        };
        // We need axios for backend-to-github calls
        // Importing dynamically or assuming axios is available if installed, 
        // but better to use fetch or install axios in backend if not present.
        // server package.json has axios? Let's check. 
        // Wait, backend package.json dependency for axios was not explicitly added, only frontend?
        // Let's use fetch which is available in Node 18+ (assuming modern node)

        const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(tokenParams)
        });
        const tokenData = await tokenRes.json();
        const accessToken = tokenData.access_token;

        if (!accessToken) return res.status(400).json({ message: 'GitHub Token Failed' });

        // 2. Get User Data
        const userRes = await fetch('https://api.github.com/user', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        const userData = await userRes.json();
        const { login: username, email, id } = userData;
        const githubId = String(id);
        const userEmail = email || `${username}@github.com`; // Fallback if email is private

        let user = await User.findOne({ githubId });
        if (!user) {
            // Check if email exists
            user = await User.findOne({ email: userEmail });
            if (user) {
                user.githubId = githubId;
                await user.save();
            } else {
                user = new User({ username, email: userEmail, githubId });
                await user.save();
            }
        }

        const jwtToken = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token: jwtToken, user: { id: user._id, username: user.username, email: user.email } });

    } catch (err) {
        console.error(err);
        res.status(400).json({ message: 'GitHub Auth Failed' });
    }
});

export default router;
