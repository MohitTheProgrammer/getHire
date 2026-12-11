import type { Request, Response } from "express";
import mongoose from "mongoose";

import Candidate from "../models/Candidate.js";
import Job from "../models/Job.js";
import Interview from "../models/Interview.js";
import { createNotification } from "../utils/createNotification.js";

const candidateStatuses = [
  "Applied",
  "Screening",
  "Shortlisted",
  "Interview",
  "Hired",
  "Rejected",
] as const;

const allowedFields = [
  "name",
  "email",
  "phone",
  "role",
  "company",
  "experience",
  "location",
  "status",
  "appliedDate",
  "avatar",
  "skills",
  "matchScore",
  "resume",
  "jobId",
] as const;

// Escape special regex characters in search terms.
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// CREATE CANDIDATE
export async function createCandidate(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { name, email, role, experience, status, skills, matchScore } =
      req.body;

    if (!name || !email || !role) {
      res.status(400).json({
        success: false,
        message: "Name, email and role are required",
      });
      return;
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof role !== "string" ||
      !/^\S+@\S+\.\S+$/.test(email.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid name, email and role",
      });
      return;
    }

    if (status !== undefined && !candidateStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: "Invalid candidate status",
      });
      return;
    }

    if (
      experience !== undefined &&
      (!Number.isFinite(Number(experience)) || Number(experience) < 0)
    ) {
      res.status(400).json({
        success: false,
        message: "Experience must be a non-negative number",
      });
      return;
    }

    if (
      matchScore !== undefined &&
      (!Number.isFinite(Number(matchScore)) ||
        Number(matchScore) < 0 ||
        Number(matchScore) > 100)
    ) {
      res.status(400).json({
        success: false,
        message: "Match score must be between 0 and 100",
      });
      return;
    }

    if (
      skills !== undefined &&
      (!Array.isArray(skills) ||
        !skills.every((skill) => typeof skill === "string"))
    ) {
      res.status(400).json({
        success: false,
        message: "Skills must be an array of strings",
      });
      return;
    }

    if (req.body.jobId !== undefined && req.body.jobId !== null && req.body.jobId !== "") {
      if (typeof req.body.jobId !== "string" || !mongoose.isValidObjectId(req.body.jobId)) {
        res.status(400).json({ success: false, message: "Invalid job ID" });
        return;
      }
      const job = await Job.findOne({ _id: req.body.jobId, createdBy: req.user!.id });
      if (!job) {
        res.status(400).json({ success: false, message: "Job not found" });
        return;
      }
    }

    const candidateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        candidateData[field] = req.body[field];
      }
    }

    if (candidateData.jobId === "") candidateData.jobId = null;

    // Ownership always comes from the authenticated token.
    candidateData.createdBy = req.user!.id;

    const candidate = await Candidate.create(candidateData);
    await createNotification({
      userId: req.user!.id,
      preference: "newApplications",
      title: "New candidate added",
      description: `${candidate.name} was added to your candidate pipeline.`,
      type: "candidate",
      path: "/candidates",
    });

    res.status(201).json({
      success: true,
      message: "Candidate created successfully",
      candidate,
    });
  } catch (error) {
    console.error("Create candidate error:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Unable to create candidate",
    });
  }
}

// GET ALL CANDIDATES
export async function getCandidates(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";

    const status = typeof req.query.status === "string" ? req.query.status : "";

    const filter: Record<string, unknown> = {
      createdBy: req.user!.id,
    };

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), "i");

      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { role: searchRegex },
        { location: searchRegex },
      ];
    }

    if (status) {
      if (
        !candidateStatuses.includes(
          status as (typeof candidateStatuses)[number],
        )
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid candidate status",
        });
        return;
      }

      filter.status = status;
    }

    const [candidates, total] = await Promise.all([
      Candidate.find(filter)
        .sort({ appliedDate: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Candidate.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      candidates,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get candidates error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch candidates",
    });
  }
}

// GET SINGLE CANDIDATE
export async function getCandidateById(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid candidate ID",
      });
      return;
    }

    const candidate = await Candidate.findOne({
      _id: id,
      createdBy: req.user!.id,
    });

    if (!candidate) {
      res.status(404).json({
        success: false,
        message: "Candidate not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      candidate,
    });
  } catch (error) {
    console.error("Get candidate error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch candidate",
    });
  }
}

// UPDATE CANDIDATE
export async function updateCandidate(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid candidate ID",
      });
      return;
    }

    const updates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.jobId === "") updates.jobId = null;

    if (Object.keys(updates).length === 0) {
      res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
      return;
    }

    if (
      updates.status !== undefined &&
      !candidateStatuses.includes(
        updates.status as (typeof candidateStatuses)[number],
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid candidate status",
      });
      return;
    }

    if (
      updates.skills !== undefined &&
      (!Array.isArray(updates.skills) ||
        !updates.skills.every((skill) => typeof skill === "string"))
    ) {
      res.status(400).json({
        success: false,
        message: "Skills must be an array of strings",
      });
      return;
    }

    if (updates.email !== undefined &&
      (typeof updates.email !== "string" || !/^\S+@\S+\.\S+$/.test(updates.email.trim()))) {
      res.status(400).json({ success: false, message: "Please provide a valid email" });
      return;
    }

    if (updates.experience !== undefined &&
      (!Number.isFinite(Number(updates.experience)) || Number(updates.experience) < 0)) {
      res.status(400).json({ success: false, message: "Experience must be a non-negative number" });
      return;
    }

    if (updates.matchScore !== undefined &&
      (!Number.isFinite(Number(updates.matchScore)) || Number(updates.matchScore) < 0 || Number(updates.matchScore) > 100)) {
      res.status(400).json({ success: false, message: "Match score must be between 0 and 100" });
      return;
    }

    if (updates.jobId !== undefined && updates.jobId !== null && updates.jobId !== "") {
      if (typeof updates.jobId !== "string" || !mongoose.isValidObjectId(updates.jobId)) {
        res.status(400).json({ success: false, message: "Invalid job ID" });
        return;
      }
      const job = await Job.findOne({ _id: updates.jobId, createdBy: req.user!.id });
      if (!job) {
        res.status(400).json({ success: false, message: "Job not found" });
        return;
      }
    }

    const existingCandidate = await Candidate.findOne({
      _id: id,
      createdBy: req.user!.id,
    });

    if (!existingCandidate) {
      res.status(404).json({
        success: false,
        message: "Candidate not found",
      });
      return;
    }

    const previousStatus = existingCandidate.status;

    Object.assign(existingCandidate, updates);

    const candidate = await existingCandidate.save();

    if (updates.status !== undefined && updates.status !== previousStatus) {
      await createNotification({
        userId: req.user!.id,
        preference: "candidateUpdates",
        title: "Candidate status updated",
        description: `${candidate.name}'s status changed from ${previousStatus} to ${candidate.status}.`,
        type: "candidate",
        path: "/candidates",
      });
    }

    if (!candidate) {
      res.status(404).json({
        success: false,
        message: "Candidate not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Candidate updated successfully",
      candidate,
    });
  } catch (error) {
    console.error("Update candidate error:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Unable to update candidate",
    });
  }
}

// DELETE CANDIDATE
export async function deleteCandidate(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid candidate ID",
      });
      return;
    }

    const candidate = await Candidate.findOneAndDelete({
      _id: id,
      createdBy: req.user!.id,
    });

    if (!candidate) {
      res.status(404).json({
        success: false,
        message: "Candidate not found",
      });
      return;
    }

    await Interview.deleteMany({
      candidateId: candidate._id,
      createdBy: req.user!.id,
    });

    res.status(200).json({
      success: true,
      message: "Candidate deleted successfully",
    });
  } catch (error) {
    console.error("Delete candidate error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete candidate",
    });
  }
}
