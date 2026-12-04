import { Router } from "express";

import { protect } from "../middleware/auth.middleware.js";

import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
} from "../controllers/job.controller.js";

const router = Router();

router.use(protect);

router.route("/").post(createJob).get(getJobs);

router.route("/:id").get(getJobById).put(updateJob).delete(deleteJob);

export default router;
