const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const User = require('./models/User');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes

// POST /api/auth/signup - Register a new user
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password, role, phone, farmName, farmLocation, farmSize, crops } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password,
      role: role || 'farmer',
      phone: phone || '',
      farmName: farmName || '',
      farmLocation: farmLocation || '',
      farmSize: farmSize || '',
      crops: crops || '',
      statusHistory: [{
        status: 'Pending',
        changedAt: new Date(),
        notes: 'Initial application'
      }]
    });

    await user.save();

    res.status(201).json({ 
      message: 'User registered successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// POST /api/auth/signin - Login user
app.post('/api/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    res.json({ 
      message: 'Login successful',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// GET /api/farmers - Get all farmers (for admin)
app.get('/api/farmers', async (req, res) => {
  try {
    const farmers = await User.find({ role: 'farmer' }).select('-password').sort({ createdAt: -1 });
    res.json(farmers);
  } catch (error) {
    console.error('Get farmers error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/farmers/:id - Get farmer by ID (for farmer dashboard)
app.get('/api/farmers/:id', async (req, res) => {
  try {
    const farmer = await User.findById(req.params.id).select('-password');
    if (!farmer) {
      return res.status(404).json({ message: 'Farmer not found' });
    }
    res.json(farmer);
  } catch (error) {
    console.error('Get farmer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/farmers/:id/status - Update farmer certification status (for admin)
app.put('/api/farmers/:id/status', async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    if (!['Pending', 'Certified', 'Declined'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const farmer = await User.findById(req.params.id);
    if (!farmer) {
      return res.status(404).json({ message: 'Farmer not found' });
    }

    // Update status
    farmer.certificationStatus = status;
    farmer.updatedAt = new Date();
    
    // Add to status history
    farmer.statusHistory.push({
      status,
      changedAt: new Date(),
      notes: notes || ''
    });

    await farmer.save();

    res.json({ 
      message: 'Status updated successfully',
      farmer: farmer.toObject()
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/farmers/:id - Update farmer profile
app.put('/api/farmers/:id', async (req, res) => {
  try {
    const { phone, farmName, farmLocation, farmSize, crops } = req.body;

    const farmer = await User.findById(req.params.id);
    if (!farmer) {
      return res.status(404).json({ message: 'Farmer not found' });
    }

    // Update fields
    if (phone !== undefined) farmer.phone = phone;
    if (farmName !== undefined) farmer.farmName = farmName;
    if (farmLocation !== undefined) farmer.farmLocation = farmLocation;
    if (farmSize !== undefined) farmer.farmSize = farmSize;
    if (crops !== undefined) farmer.crops = crops;
    farmer.updatedAt = new Date();

    await farmer.save();

    res.json({ 
      message: 'Profile updated successfully',
      farmer: farmer.select('-password')
    });
  } catch (error) {
    console.error('Update farmer error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/admin/create - Create admin user (run once to create admin)
app.post('/api/admin/create', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      // Update existing user to admin
      existingUser.role = 'admin';
      existingUser.certificationStatus = 'Certified';
      await existingUser.save();
      
      return res.status(200).json({ 
        message: 'User promoted to admin successfully',
        user: {
          id: existingUser._id,
          name: existingUser.name,
          email: existingUser.email,
          role: existingUser.role
        }
      });
    }

    const admin = new User({
      name,
      email,
      password,
      role: 'admin',
      certificationStatus: 'Certified'
    });

    await admin.save();

    res.status(201).json({ 
      message: 'Admin created successfully',
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role
      }
    });
  } catch (error) {
    console.error('Create admin error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
