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

    console.log("Request body:", req.body);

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

export { register, login, logout };
