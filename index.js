import express from "express";
import { createServer } from "node:http";
import { initSocket } from "./src/configs/socket.js";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./src/configs/mongo.js";
import mainRouter from "./src/routers/index.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", mainRouter);

connectDB();

const server = createServer(app);
initSocket(server);
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
