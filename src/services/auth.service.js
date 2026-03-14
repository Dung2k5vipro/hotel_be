const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');
const signToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'change_me', {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });
};
const register = async (payload) => {
  // TODO: Add business logic for registration.
  const hashedPassword = await bcrypt.hash(payload.password || '123456', 10);
  const user = await userModel.createUser({
    ...payload,
    password: hashedPassword
  });
  const token = signToken({
    id: user.id,
    role: user.role || 'customer'
  });
  return { user, token };
};
const login = async (payload) => {
  // TODO: Add business logic for login and password verification.
  const user = await userModel.findByEmail(payload.email);
  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }
  const token = signToken({
    id: user.id,
    role: user.role || 'customer'
  });
  return { user, token };
};
const getProfile = async (userId) => {
  // TODO: Add business logic for profile retrieval.
  const user = await userModel.findById(userId);
  return user;
};
module.exports = {
  register,
  login,
  getProfile
};
