import { Router } from "express";

import authenticate from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import { createLeadSchema, getLeadsQuerySchema, leadIdSchema,updateLeadSchema } from "../validators/lead.validator.js";

import {
  createLeadController,
  getLeadsController,
  getLeadByIdController,
  updateLeadController
} from "../controllers/lead.controller.js";

const router = Router();

// Create a new lead
router.post( "/", authenticate, validate(createLeadSchema), createLeadController);

router.get( "/", authenticate, validate(getLeadsQuerySchema, "query"), getLeadsController);

router.get( "/:id", authenticate, validate(leadIdSchema, "params"), getLeadByIdController);

router.patch( "/:id", authenticate, validate(leadIdSchema, "params"), validate(updateLeadSchema), updateLeadController);

export default router;