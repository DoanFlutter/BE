import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Session from "../models/session.model.js";
import User from "../models/user.model.js";
import { disconnectSession, disconnectUser } from "../configs/socket.js";
import { createNotification } from "./notification.service.js";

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
const notifyAccount = async (userId, title, message) => {
  try {
    await createNotification({ user_id: userId, title, message, type: "system", isRead: false });
  } catch (error) {
    console.error("Account notification failed:", error.message);
  }
};

export const updateMe = async (userId, data) => {
  const user = await User.findById(userId);
  if (!user) return null;
  const labels = { full_name: "Họ tên", email: "Email", phone: "Số điện thoại" };
  const before = Object.fromEntries(Object.keys(labels).map(key => [key, user[key]]));
  for (const key of Object.keys(labels)) {
    if (Object.hasOwn(data, key)) user[key] = data[key];
  }
  await user.validate();
  const changed = Object.keys(labels).filter(key => (before[key] ?? "") !== (user[key] ?? ""));
  if (!changed.length) return publicUser(user);
  await user.save();
  await notifyAccount(userId, "Cập nhật thông tin cá nhân thành công",
    "Thông tin đã thay đổi: " + changed.map(key => labels[key]).join(", ") +
    ". Nếu bạn không thực hiện thay đổi này, hãy liên hệ quản trị viên.");
  return publicUser(user);
};
export const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId);
  if (!user || !await bcrypt.compare(currentPassword, user.password)) throw new Error("Incorrect password");
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  await Session.deleteMany({ user_id: userId });
  disconnectUser(userId);
  await notifyAccount(userId, "Đổi mật khẩu thành công",
    "Mật khẩu tài khoản đã được thay đổi. Các phiên đăng nhập cũ đã bị thu hồi. Nếu bạn không thực hiện thay đổi này, hãy liên hệ quản trị viên.");
};
