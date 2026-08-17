import express from "express";
import Config from "../models/Config.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
   const config = await Config.findOne({
  active: true,
})
  .sort({ config_version: -1 })
  .lean();

    if (!config) {
      return res.status(404).json({
        message: "Configuration not found",
      });
    }

    const activeQuestions = config.questions
      .filter((question) => question.active)
      .sort((a, b) => a.order - b.order);

    res.json({
      business: {
        name: config.business.name,
        region: config.business.region,
        currency: config.business.currency,
      },

      config_version: config.config_version,

      questions: activeQuestions,

      modifiers: config.modifiers,
    });
  } catch (error) {
    console.error("Config fetch failed:", error);

    res.status(500).json({
      message: "Failed to fetch configuration",
    });
  }
});

export default router;