// src/middlewares/validateIds.js
import { isValidObjectId } from "../utils/validateObjectId.js";

export function validateIds(req, res, next) {
  try {
    const check = (key, value) => {
      if (typeof value === "string" && key.toLowerCase().includes("id")) {
        if (!isValidObjectId(value)) {
          throw new Error(`Invalid ObjectId for field "${key}": ${value}`);
        }
      }
    };

    Object.entries(req.params).forEach(([k, v]) => check(k, v));
    Object.entries(req.body).forEach(([k, v]) => check(k, v));
    Object.entries(req.query).forEach(([k, v]) => check(k, v));

    next();
  } catch (err) {
    console.error("❌ Invalid ObjectId detected:", err.message);
    return res.status(400).json({ error: err.message });
  }
}
