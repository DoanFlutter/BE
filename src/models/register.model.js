import mongoose from "mongoose";

const registerSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    activity_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Activity",
      required: true,
    },

    status: {
      type: String,
      enum: ["registered", "cancelled"],
      default: "registered",
    },
  },
  {
    timestamps: true,
  }
);

registerSchema.index({ user_id: 1, activity_id: 1 }, { unique: true });

const Register = mongoose.model("Register", registerSchema);

export default Register;
