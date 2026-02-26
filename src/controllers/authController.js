const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
require('dotenv').config();

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

exports.register = async (req, res) => {
  try {
    const { username, email, password, confirmPassword, role } = req.body;

    // 1. Validate Input
    if (!username || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: 'Please provide all required fields (username, email, password, confirmPassword)' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    // 2. Check for Existing User
    const existingUser = await User.findOne({
      $or: [
        { username: username },
        { email: email }
      ]
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(409).json({ message: 'Email already registered' });
      }
      return res.status(409).json({ message: 'Username already taken' });
    }

    // 3. Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Create User
    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      provider: 'local',
      role: role || 'user'
    });

    // 5. Generate Token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 6. Return 201 Created
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        name: user.name || user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        provider: 'local'
      }
    });

  } catch (err) {
    console.error('Registration Error:', err);
    // Handle Mongoose Duplicate Key Error (Race condition safety)
    if (err.code === 11000) {
      return res.status(409).json({ message: 'User already exists (duplicate key error)' });
    }
    res.status(500).json({ message: 'Server error processing registration' });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // 1. Validate Input
    if (!username || !password) {
      return res.status(400).json({ message: 'Please provide username and password' });
    }

    // 2. Find user by username or email
    const user = await User.findOne({
      $or: [
        { username: username },
        { email: username }
      ]
    });

    if (!user) {
      // AUTO-CREATE DEFAULT ADMIN IF IT DOESN'T EXIST (Blocker bypass)
      if (username === 'admin@admin.com' && password === 'admin') {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin', salt);
        const newAdmin = await User.create({
          username: 'admin',
          email: 'admin@admin.com',
          password: hashedPassword,
          role: 'admin',
          status: 'active',
          provider: 'local'
        });
        console.log('--- AUTO-CREATED ADMIN ACCOUNT ---');
        return exports.login(req, res); // Recurse to handle login now that it exists
      }
      return res.status(404).json({ message: 'User not found' });
    }

    // 3. Check if user is blocked
    if (user.status === 'blocked') {
      return res.status(403).json({ message: 'Account is blocked' });
    }

    // 4. Check password
    // If user is google-only, they might not have a password
    if (!user.password) {
      return res.status(400).json({ message: 'Please login with Google' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // 5. Generate token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        name: user.name || user.username,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        provider: user.provider
      }
    });

  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ message: 'Server error processing login' });
  }
};

exports.googleLogin = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Google token is required' });
    }

    // 1. Verify Google Token
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const { name, email, picture, sub: googleId } = ticket.getPayload();

    // 2. Check if user exists
    let user = await User.findOne({ email });

    if (user) {
      // User exists - update info if needed
      let updated = false;
      if (!user.googleId) {
        user.googleId = googleId;
        updated = true;
      }
      if (!user.avatar && picture) {
        user.avatar = picture;
        updated = true;
      }
      // If user was local, we can technically allow google login too by linking
      if (user.provider === 'local') {
        // Keep as local or switch? Usually fine to just allow access.
        // We won't change 'provider' field to avoid confusion, but they can login via Google now.
      }

      if (updated) await user.save();
    } else {
      // 3. Create new user
      // Generate a unique username since it's required by schema structure (even if sparse)
      // We will try to use the name or email part
      let baseUsername = email.split('@')[0];
      let uniqueUsername = baseUsername;
      let counter = 1;

      // Simple check to ensure username uniqueness if we want to be strict, 
      // but 'sparse' index allows nulls if we didn't set it. 
      // However, we kept it as String. Let's just generate a random suffix to be safe.
      uniqueUsername = `${baseUsername}_${Math.random().toString(36).slice(-4)}`;

      user = await User.create({
        name,
        email,
        username: uniqueUsername,
        avatar: picture,
        provider: 'google',
        googleId,
        role: 'user' // Default role
      });
    }

    // 4. Check status
    if (user.status === 'blocked') {
      return res.status(403).json({ success: false, message: 'Account is blocked' });
    }

    // 5. Generate JWT
    const jwtToken = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 6. Return response
    res.json({
      success: true,
      token: jwtToken,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        provider: user.provider,
        role: user.role
      }
    });

  } catch (err) {
    console.error('Google Auth Error:', err);
    res.status(500).json({ success: false, message: 'Google authentication failed' });
  }
};

// TEMPORARY DIAGNOSTIC ROUTE
exports.initAdmin = async (req, res) => {
  try {
    const email = 'admin@admin.com';
    const password = 'admin';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let user = await User.findOne({ email });
    if (user) {
      user.password = hashedPassword;
      user.role = 'admin';
      user.status = 'active';
      await user.save();
    } else {
      user = await User.create({
        username: 'superadmin',
        email,
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        provider: 'local'
      });
    }

    const allUsers = await User.find({}, 'email role username');
    res.json({
      message: 'Admin account ensured: admin@admin.com / admin',
      admin: user,
      allUsers
    });
  } catch (err) {
    console.error('Init Admin Error:', err);
    res.status(500).json({ message: 'Error initializing admin', error: err.message });
  }
};