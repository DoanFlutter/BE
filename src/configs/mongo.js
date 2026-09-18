import mongoose from "mongoose";

const connectDB = async (callback) => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);
    console.log("MongoDB connected successfully");
    if (callback) {
      callback();
    }
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

export default connectDB;
