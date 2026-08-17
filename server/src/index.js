import dns from "dns";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import configRoutes from "./routes/configRoutes.js";
import connectDB from "./config/db.js";
import estimateRoutes from "./routes/estimateRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/config", configRoutes);
app.use("/api/estimate", estimateRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
connectDB();

app.get("/", (req, res) => {
    res.json({
        message: "Roof Estimator API is running"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});