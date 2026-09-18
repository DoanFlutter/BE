import * as authService from "../services/auth.service.js";

const register = async (req, res) => {
  try {
    const { student_code, full_name, email, phone, password } = req.body;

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
      req.body.device || "Flutter",
      req.ip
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
    const { email, password, device } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const result = await authService.login(
      email,
      password,
      device || "Flutter",
      req.ip
    );

    return res.status(200).json({
      message: "Login successfully",
      data: result,
    });
  } catch (error) {
    if (error.message === "Invalid email or password") {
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

export { register, login, logout };
