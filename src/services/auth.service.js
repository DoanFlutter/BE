import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Session from "../models/session.model.js";
import User from "../models/user.model.js";
import { disconnectSession, disconnectUser } from "../configs/socket.js";

export const generateAccessToken = (user, sessionId) => {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
      sessionId,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_TTL,
    }
  );
};

export const createSession = async (user, device, ipAddress, userAgent) => {
  const session = await Session.create({
    user_id: user._id,
    device,
    ip_address: ipAddress,
  });

  return session;
};

export const register = async (
  student_code,
  full_name,
  email,
  phone,
  password,
  role
) => {
  const existingUser = await User.findOne({
    $or: [{ email }, { student_code }],
  });

  if (existingUser) {
    if (existingUser.email === email) {
      throw new Error("Email already exists");
    }

    if (existingUser.student_code === student_code) {
      throw new Error("Student code already exists");
    }
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    student_code,
    full_name,
    email,
    phone,
    password: hashedPassword,
    role: role ?? "student",
  });

  return {
    user: {
      id: user._id,
      student_code: user.student_code,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  };
};

export const login = async (student_code, password, device, ipAddress) => {
  const user = await User.findOne({ student_code });

  if (!user) {
    throw new Error("Invalid student code or password");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new Error("Invalid student code or password");
  }

  const session = await createSession(user, device, ipAddress);

  const accessToken = generateAccessToken(user, session._id);

  return {
    accessToken,
    user: {
      id: user._id,
      student_code: user.student_code,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    },
  };
};

export const logout = async (sessionId) => {
  await Session.findByIdAndDelete(sessionId);
  disconnectSession(sessionId);
};

const publicUser = user => user ? ({
  id: user._id, student_code: user.student_code, full_name: user.full_name,
  email: user.email, phone: user.phone, role: user.role,
}) : null;

export const getMe = async userId => publicUser(await User.findById(userId));
export const updateMe = async (userId, data) => publicUser(await User.findByIdAndUpdate(userId, data, { new: true, runValidators: true }));
export const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId);
  if (!user || !await bcrypt.compare(currentPassword, user.password)) throw new Error("Incorrect password");
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  await Session.deleteMany({ user_id: userId });
  disconnectUser(userId);
};
