import dns from "dns";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Config from "./src/models/Config.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

dotenv.config();

try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to MongoDB");

    const result = await Config.updateOne(
        { config_version: 3 },
        { $set: { active: true } }
    );

    console.log("Update result:", result);

    await mongoose.disconnect();

    console.log("Database connection closed");
} catch (error) {
    console.error("Failed:", error);
}