
import { Router } from "express";

import { protect } from "../middleware/auth.middleware.js";

import {
  createInterview,
  getInterviews,
  getInterviewById,
  updateInterview,
  deleteInterview,
} from "../controllers/interview.controller.js";

const router = Router();

router.use(protect);

router.route("/")
  .post(createInterview)
  .get(getInterviews);

router.route("/:id")
  .get(getInterviewById)
  .put(updateInterview)
  .delete(deleteInterview);

export default router;
