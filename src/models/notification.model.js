import mongoose from "mongoose";

const schema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  activity_id: { type: mongoose.Schema.Types.ObjectId, ref: "Activity" },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ["system", "activity", "other", "success", "error", "reminder"], default: "other" },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });
schema.index({ user_id: 1, createdAt: -1 });
export default mongoose.model("Notification", schema);
