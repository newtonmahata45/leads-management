import crypto from "node:crypto";
import "dotenv/config";
const authenticate = (req, res, next) => {
  try {
    const apiKey = req.headers["x-api-key"];
    const validApiKey = process.env.API_KEY;

    if (!validApiKey) {
      console.error("API_KEY environment variable is missing");

      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }

    if (
      typeof apiKey !== "string" ||
      apiKey.length !== validApiKey.length
    ) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Invalid API key",
      });
    }

    const isValid = crypto.timingSafeEqual(
      Buffer.from(apiKey),
      Buffer.from(validApiKey)
    );

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Invalid API key",
      });
    }

    next();
  } catch (error) {
    console.error("Error in authentication middleware:", error);
    next(error);
  }
};

export default authenticate;