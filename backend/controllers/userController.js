const bcrypt = require('bcryptjs');
const User = require('../models/User');

exports.getUsers = async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error retrieving users' });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    // Delete password hash before sending
    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error retrieving user' });
  }
};

exports.createUser = async (req, res) => {
  const { username, password, email, role } = req.body;
  if (!username || !password || !email) {
    return res.status(400).json({ message: 'Username, password, and email are required' });
  }

  try {
    const existingUser = await User.findByUsername(username);
    if (existingUser) {
      return res.status(400).json({ message: 'Username is already taken' });
    }

    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userId = await User.create({
      username,
      password: hashedPassword,
      email,
      role
    });

    res.status(201).json({
      message: 'User created successfully',
      id: userId,
      username,
      email,
      role
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating user' });
  }
};

exports.updateUser = async (req, res) => {
  const { username, password, email, role } = req.body;
  const userId = req.params.id;

  if (!username || !email || !role) {
    return res.status(400).json({ message: 'Username, email, and role are required' });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let success;
    if (password && password.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      success = await User.updateWithPassword(userId, {
        username,
        password: hashedPassword,
        email,
        role
      });
    } else {
      success = await User.update(userId, {
        username,
        email,
        role
      });
    }

    if (success) {
      res.json({ message: 'User updated successfully' });
    } else {
      res.status(400).json({ message: 'Failed to update user' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating user' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const success = await User.delete(req.params.id);
    if (success) {
      res.json({ message: 'User deleted successfully' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deleting user' });
  }
};
