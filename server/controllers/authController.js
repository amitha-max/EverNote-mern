const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

// Register User - Simple validation, accepts any reasonable data
const register = async (req, res) => {
  try {
    console.log('Registration request received:', req.body);
    
    const { username, email, password, firstName, lastName } = req.body;

    // Basic validation - just check if fields exist
    if (!username || !email || !password || !firstName || !lastName) {
      return res.status(400).json({ 
        success: false,
        message: 'All fields are required (username, email, password, firstName, lastName)' 
      });
    }

    // Simple email check - just needs @ and .
    if (!email.includes('@') || !email.includes('.')) {
      return res.status(400).json({ 
        success: false,
        message: 'Please enter a valid email address (like amita@gmail.com)' 
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });
    
    if (existingUser) {
      const field = existingUser.email === email ? 'email' : 'username';
      return res.status(400).json({ 
        success: false,
        message: `This ${field} is already taken. Please choose another.` 
      });
    }

    // Create user
    const user = new User({
      username: username.trim(),
      email: email.toLowerCase().trim(),
      password,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      isEmailVerified: true
    });

    await user.save();
    
    console.log('✅ SUCCESS! User registered:');
    console.log('- Username:', user.username);
    console.log('- Email:', user.email);
    console.log('- Name:', `${user.firstName} ${user.lastName}`);

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: `Welcome ${user.firstName}! Registration successful!`,
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName} ${user.lastName}`
      }
    });
    
  } catch (error) {
    console.error('❌ Registration error:', error.message);
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ 
        success: false,
        message: `This ${field} is already taken. Please choose another.` 
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Registration failed. Please try again.'
    });
  }
};

// Login User
const login = async (req, res) => {
  try {
    console.log('Login attempt for:', req.body.email);
    
    const { email, password } = req.body;

    // Find user and include password for comparison
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({ 
        success: false,
        message: 'Account is deactivated' 
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      console.log('❌ Invalid password for user:', email);
      return res.status(401).json({ 
        success: false,
        message: 'Invalid email or password' 
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    console.log('✅ Login successful for:', email);
    
    res.json({
      success: true,
      message: 'Login successful! Welcome back!',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName} ${user.lastName}`,
        isEmailVerified: user.isEmailVerified,
        preferences: user.preferences,
        subscription: user.subscription,
        lastLogin: user.lastLogin
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
};

// Get Current User
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName} ${user.lastName}`,
        isEmailVerified: true,
        preferences: {
          theme: 'light',
          defaultView: 'list',
          autoSave: true,
          notifications: { email: true, push: true }
        },
        subscription: {
          type: 'free',
          features: { maxNotes: 100, maxStorage: 100, collaborators: 0 }
        }
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  register,
  login,
  getMe
};