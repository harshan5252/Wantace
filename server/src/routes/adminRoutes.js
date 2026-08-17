import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import Lead from "../models/Lead.js";
import Config from "../models/Config.js";

const router = express.Router();

router.get("/test", authMiddleware, (req, res) => {
  res.json({
    message: "Owner access granted",
    user: req.user
  });
});

router.get("/leads", authMiddleware, async (req, res) => {
  try {
    const leads = await Lead.find()
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      leads
    });
  } catch (error) {
    console.error("Failed to fetch leads:", error);

    res.status(500).json({
      message: "Failed to fetch leads"
    });
  }
});

router.get("/config", authMiddleware, async (req, res) => {
  try {
    const config = await Config.findOne({
  active: true
})
  .sort({ config_version: -1 })
  .lean();

    if (!config) {
      return res.status(404).json({
        message: "Configuration not found"
      });
    }

    res.json({
      config
    });

  } catch (error) {
    console.error("Failed to fetch admin config:", error);

    res.status(500).json({
      message: "Failed to fetch configuration"
    });
  }
});
router.put("/config", authMiddleware, async (req, res) => {
  try {
    const currentConfig = await Config.findOne({
      active: true
    })
      .sort({ config_version: -1 })
      .lean();

    if (!currentConfig) {
      return res.status(404).json({
        message: "Current configuration not found"
      });
    }

    const { business, questions, modifiers } = req.body;

    // Deactivate the current configuration
    await Config.updateOne(
      { _id: currentConfig._id },
      { $set: { active: false } }
    );

    // Create the new active configuration
    const newConfig = await Config.create({
      config_version: currentConfig.config_version + 1,

      active: true,

      business: business || currentConfig.business,

      questions: questions || currentConfig.questions,

      modifiers: modifiers || currentConfig.modifiers
    });

    res.json({
      message: "Configuration updated successfully",

      config_version: newConfig.config_version,

      config: newConfig
    });

  } catch (error) {
    console.error("Failed to update configuration:", error);

    res.status(500).json({
      message: "Failed to update configuration"
    });
  }
});

export default router;