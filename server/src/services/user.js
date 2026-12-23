const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const User = require('../models/User');


const blacklist = new Set();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = '1d';

if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not set. Copy .env.example to .env and set a value');
}

// match the whole address, ignoring case, with no special characters
function emailPattern(email) {
    const escaped = String(email).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`^${escaped}$`, 'i');
}

async function register(email, password) {
    // check if email is taken
    const existing = await User.findOne({ email: emailPattern(email) });

    if (existing) {
        throw new Error('Email is taken');
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // store user
    const user = new User({
        email,
        hashedPassword
    });

    await user.save();

    return createSession(user);
}

async function login(email, password) {
    // check if user exists
    const user = await User.findOne({ email: emailPattern(email) });

    if (!user) {
        throw new Error('Incorrect email or password');
    }

    // verify password
    const match = await bcrypt.compare(password, user.hashedPassword);

    if (!match) {
        throw new Error('Incorrect email or password');
    }

    return createSession(user);
}

function logout(token) {
    blacklist.add(token);
}

function createSession(user) {
    const payload = {
        email: user.email,
        _id: user._id
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return {
        email: user.email,
        accessToken,
        _id: user._id
    };
}

function validateToken(token) {
    if (blacklist.has(token)) {
        throw new Error('Token is blacklisted');
    }
    return jwt.verify(token, JWT_SECRET);
}

module.exports = {
    register,
    login,
    logout,
    validateToken
};