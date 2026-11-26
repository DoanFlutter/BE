import * as authService from "../services/auth.service.js";

const register = async (req, res) => {
  try {
    const { student_code, full_name, email, phone, password, role } = req.body;

    if (!student_code || !full_name || !email || !phone || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const result = await authService.register(
      student_code,
      full_name,
      email,
      phone,
      password,
      role
    );

    return res.status(201).json({
      message: "Register successfully",
      data: result,
    });
  } catch (error) {
    if (
      error.message === "Email already exists" ||
      error.message === "Student code already exists"
    ) {
      return res.status(409).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const login = async (req, res) => {
  try {
    const { student_code, password, device } = req.body;

    if (!student_code || !password) {
      return res.status(400).json({
        message: "Student code and password are required",
      });
    }

    const result = await authService.login(
      student_code,
      password,
      device || "Flutter",
      req.ip
    );

    return res.status(200).json({
      message: "Login successfully",
      data: result,
    });
  } catch (error) {
    console.error("Login error:", error);
    if (error.message === "Invalid student code or password") {
      return res.status(401).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const logout = async (req, res) => {
  try {
    await authService.logout(req.user.sessionId);

    return res.status(200).json({
      message: "Logout successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const me = async (req, res) => {
  try {
    const user = await authService.getMe(req.user.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ data: user });
  } catch (_) { return res.status(500).json({ message: "Internal server error" }); }
};

const updateMe = async (req, res) => {
  try {
    const { full_name, email, phone } = req.body;
    if (typeof full_name !== "string" || !full_name.trim() ||
        typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof phone !== "string" || !/^[0-9+ ()-]{7,20}$/.test(phone.trim())) {
      return res.status(400).json({ message: "Invalid profile information" });
    }
    const user = await authService.updateMe(req.user.userId, { full_name: full_name.trim(), email: email.trim(), phone: phone.trim() });
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ data: user });
  } catch (error) {
    return res.status(error.code === 11000 ? 409 : 500).json({ message: error.code === 11000 ? "Email already exists" : "Internal server error" });
  }
};

const changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (typeof current_password !== "string" || typeof new_password !== "string" || new_password.length < 6 || Buffer.byteLength(new_password) > 72) {
      return res.status(400).json({ message: "Invalid password" });
    }
    await authService.changePassword(req.user.userId, current_password, new_password);
    return res.json({ message: "Password changed successfully" });
  } catch (error) {
    return res.status(error.message === "Incorrect password" ? 400 : 500).json({ message: error.message === "Incorrect password" ? error.message : "Internal server error" });
  }
};

export { register, login, logout, me, updateMe, changePassword };
