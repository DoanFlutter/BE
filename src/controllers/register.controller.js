import * as registerService from "../services/register.service.js";

export const getMyRegisters = async (req, res) => {
  try {
    const registrations = await registerService.getMyRegisters(req.user.userId);

    return res.status(200).json({
      data: registrations,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const createRegister = async (req, res) => {
  try {
    const registration = await registerService.createRegister(
      req.user.userId,
      req.body.activity_id
    );

    return res.status(201).json({
      message: "Activity registration successful",
      data: registration,
    });
  } catch (error) {
    const clientErrors = [
      "Activity not found",
      "Activity is not available for registration",
      "Registration deadline has passed",
      "Already registered for this activity",
      "Activity is full",
      "Registration deadline must be before activity start time",
    ];

    if (error.code === 11000) return res.status(400).json({ message: 'Already registered for this activity' });
    if (clientErrors.includes(error.message)) {
      return res.status(error.message === "Activity not found" ? 404 : 400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const cancelRegister = async (req, res) => {
  try {
    await registerService.cancelRegister(
      req.user.userId,
      req.params.activityId
    );

    return res.status(200).json({
      message: "Activity registration cancelled successfully",
    });
  } catch (error) {
    if (error.message === "Registration not found") {
      return res.status(404).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};