import express from "express";
import Config from "../models/Config.js";
import Lead from "../models/Lead.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { name, phone, email, answers } = req.body;

    // 1. Validate customer details
    if (!name || !phone || !email) {
      return res.status(400).json({
        message: "Name, phone and email are required"
      });
    }

    // 2. Validate answers object
    if (!answers || typeof answers !== "object") {
      return res.status(400).json({
        message: "Answers are required"
      });
    }

    // 3. Get current configuration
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

    const activeQuestions = config.questions
      .filter((question) => question.active)
      .sort((a, b) => a.order - b.order);

    // 4. Validate required questions
    for (const question of activeQuestions) {
      const answer = answers[question.key];

      if (
        question.required &&
        (answer === undefined || answer === null || answer === "")
      ) {
        return res.status(400).json({
          message: `${question.key} is required`
        });
      }

      // Number validation
      if (question.type === "number") {
        const numberAnswer = Number(answer);

        if (Number.isNaN(numberAnswer)) {
          return res.status(400).json({
            message: `${question.key} must be a number`
          });
        }

        if (
          question.min !== undefined &&
          numberAnswer < question.min
        ) {
          return res.status(400).json({
            message: `${question.key} must be at least ${question.min}`
          });
        }

        if (
          question.max !== undefined &&
          numberAnswer > question.max
        ) {
          return res.status(400).json({
            message: `${question.key} must be at most ${question.max}`
          });
        }
      }

      // Select validation
      if (question.type === "select") {
        const validOption = question.options.some(
          (option) => option.value === String(answer)
        );

        if (!validOption) {
          return res.status(400).json({
            message: `Invalid value for ${question.key}`
          });
        }
      }
    }

    // 5. Get answers
    const roofArea = Number(answers.roof_area);

    const materialQuestion = activeQuestions.find(
      (question) => question.key === "material"
    );

    const pitchQuestion = activeQuestions.find(
      (question) => question.key === "pitch"
    );

    const layersQuestion = activeQuestions.find(
      (question) => question.key === "layers"
    );

    const storiesQuestion = activeQuestions.find(
      (question) => question.key === "stories"
    );

    // 6. Find selected options
    const material = materialQuestion.options.find(
      (option) => option.value === String(answers.material)
    );

    const pitch = pitchQuestion.options.find(
      (option) => option.value === String(answers.pitch)
    );

    const layers = layersQuestion.options.find(
      (option) => option.value === String(answers.layers)
    );

    const stories = storiesQuestion.options.find(
      (option) => option.value === String(answers.stories)
    );

    // 7. Calculation

    // Base material cost including waste
    const baseMaterial =
      roofArea *
      material.rate_per_sqft *
      (1 + config.modifiers.waste_factor);

    // Tear-off cost
    const tearOff =
      roofArea *
      layers.tear_off_per_sqft;

    // Apply pitch and stories multipliers
    const adjusted =
      (baseMaterial + tearOff) *
      pitch.multiplier *
      stories.multiplier;

    // Add permit
    const mid =
      adjusted +
      config.modifiers.permit_flat_fee;

    // Calculate range
    const spread =
      config.modifiers.range_spread_pct / 100;

    const estimateLow = Math.round(
      mid * (1 - spread)
    );

    const estimateHigh = Math.round(
      mid * (1 + spread)
    );

    // 8. Save lead
    const lead = await Lead.create({
      name,
      phone,
      email,
      answers,
      config_version: config.config_version,
      estimate_low: estimateLow,
      estimate_high: estimateHigh
    });

    // 9. Return estimate
    res.status(201).json({
      message: "Estimate created successfully",

      estimate: {
        low: estimateLow,
        high: estimateHigh
      },

      config_version: config.config_version,

      lead_id: lead._id
    });

  } catch (error) {
    console.error("Estimate calculation failed:", error);

    res.status(500).json({
      message: "Failed to calculate estimate"
    });
  }
});

export default router;