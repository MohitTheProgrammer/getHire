import { Router } from "express";

import { protect } from "../middleware/auth.middleware.js";

import {
  createCandidate,
  getCandidates,
  getCandidateById,
  updateCandidate,
  deleteCandidate,
} from "../controllers/candidate.controller.js";

const router = Router();

// All candidate routes require authentication.
router.use(protect);

router.route("/").post(createCandidate).get(getCandidates);

router
  .route("/:id")
  .get(getCandidateById)
  .put(updateCandidate)
  .delete(deleteCandidate);

export default router;
