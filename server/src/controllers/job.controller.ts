import type { Request, Response } from "express";
import mongoose from "mongoose";

import Job from "../models/Job.js";
import Candidate from "../models/Candidate.js";
import Interview from "../models/Interview.js";
import { createNotification } from "../utils/createNotification.js";

const jobStatuses = ["Active", "Draft", "Closed"] as const;

const employmentTypes = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
] as const;

const workModes = ["Remote", "Hybrid", "On-site"] as const;

const allowedFields = [
  "title",
  "department",
  "location",
  "employmentType",
  "workMode",
  "experience",
  "salaryMin",
  "salaryMax",
  "description",
  "requirements",
  "status",
] as const;

function isValidEnum(value: unknown, values: readonly string[]) {
  return typeof value === "string" && values.includes(value);
}

// CREATE JOB
export async function createJob(req: Request, res: Response): Promise<void> {
  try {
    const {
      title,
      department,
      location,
      employmentType,
      workMode,
      experience,
      salaryMin,
      salaryMax,
      description,
      requirements,
      status,
    } = req.body;

    if (
      !title ||
      !department ||
      !location ||
      !employmentType ||
      !workMode ||
      !experience ||
      salaryMin === undefined ||
      salaryMax === undefined ||
      !description
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide all required job fields",
      });
      return;
    }

    if (!isValidEnum(employmentType, employmentTypes)) {
      res.status(400).json({
        success: false,
        message: "Invalid employment type",
      });
      return;
    }

    if (!isValidEnum(workMode, workModes)) {
      res.status(400).json({
        success: false,
        message: "Invalid work mode",
      });
      return;
    }

    if (status !== undefined && !isValidEnum(status, jobStatuses)) {
      res.status(400).json({
        success: false,
        message: "Invalid job status",
      });
      return;
    }

    if (
      !Number.isFinite(Number(salaryMin)) ||
      !Number.isFinite(Number(salaryMax)) ||
      Number(salaryMin) < 0 ||
      Number(salaryMax) < Number(salaryMin)
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide valid salary values",
      });
      return;
    }

    if (
      requirements !== undefined &&
      (!Array.isArray(requirements) ||
        !requirements.every((item) => typeof item === "string"))
    ) {
      res.status(400).json({
        success: false,
        message: "Requirements must be an array of strings",
      });
      return;
    }

    const job = await Job.create({
      title,
      department,
      location,
      employmentType,
      workMode,
      experience,
      salaryMin,
      salaryMax,
      description,
      requirements: requirements ?? [],
      status: status ?? "Draft",
      createdBy: req.user!.id,
    });

    await createNotification({
      userId: req.user!.id,
      preference: "jobUpdates",
      title: "Job opening created",
      description: `${job.title} has been added to your job openings.`,
      type: "job",
      path: "/jobs",
    });

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      job: {
        ...job.toObject(),
        applicants: 0,
      },
    });
  } catch (error) {
    console.error("Create job error:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Unable to create job",
    });
  }
}

// GET ALL JOBS
export async function getJobs(req: Request, res: Response): Promise<void> {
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
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(safeSearch, "i");

      filter.$or = [
        { title: regex },
        { department: regex },
        { location: regex },
      ];
    }

    if (status) {
      if (!isValidEnum(status, jobStatuses)) {
        res.status(400).json({
          success: false,
          message: "Invalid job status",
        });
        return;
      }

      filter.status = status;
    }

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Job.countDocuments(filter),
    ]);

    const jobIds = jobs.map((job) => job._id);

    const applicantCounts = await Candidate.aggregate([
      {
        $match: {
          createdBy: new mongoose.Types.ObjectId(req.user!.id),
          jobId: { $in: jobIds },
        },
      },
      {
        $group: {
          _id: "$jobId",
          count: { $sum: 1 },
        },
      },
    ]);

    const countMap = new Map(
      applicantCounts.map((item) => [item._id.toString(), item.count]),
    );

    const jobsWithApplicants = jobs.map((job) => ({
      ...job,
      applicants: countMap.get(job._id.toString()) ?? 0,
    }));

    res.status(200).json({
      success: true,
      jobs: jobsWithApplicants,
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
    console.error("Get jobs error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch jobs",
    });
  }
}

// GET SINGLE JOB
export async function getJobById(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
      return;
    }

    const job = await Job.findOne({
      _id: id,
      createdBy: req.user!.id,
    }).lean();

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Job not found",
      });
      return;
    }

    const applicants = await Candidate.countDocuments({
      jobId: job._id,
      createdBy: req.user!.id,
    });

    res.status(200).json({
      success: true,
      job: {
        ...job,
        applicants,
      },
    });
  } catch (error) {
    console.error("Get job error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch job",
    });
  }
}

// UPDATE JOB
export async function updateJob(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
      return;
    }

    const updates: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
      return;
    }

    if (
      updates.employmentType !== undefined &&
      !isValidEnum(updates.employmentType, employmentTypes)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid employment type",
      });
      return;
    }

    if (
      updates.workMode !== undefined &&
      !isValidEnum(updates.workMode, workModes)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid work mode",
      });
      return;
    }

    if (
      updates.status !== undefined &&
      !isValidEnum(updates.status, jobStatuses)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid job status",
      });
      return;
    }

    if (
      updates.requirements !== undefined &&
      (!Array.isArray(updates.requirements) ||
        !updates.requirements.every((item) => typeof item === "string"))
    ) {
      res.status(400).json({
        success: false,
        message: "Requirements must be an array of strings",
      });
      return;
    }

    const job = await Job.findOne({
      _id: id,
      createdBy: req.user!.id,
    });

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Job not found",
      });
      return;
    }

    const nextSalaryMin = Number(updates.salaryMin ?? job.salaryMin);

    const nextSalaryMax = Number(updates.salaryMax ?? job.salaryMax);

    if (
      !Number.isFinite(nextSalaryMin) ||
      !Number.isFinite(nextSalaryMax) ||
      nextSalaryMin < 0 ||
      nextSalaryMax < nextSalaryMin
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide valid salary values",
      });
      return;
    }

    Object.assign(job, updates);

    await job.save();

    const applicants = await Candidate.countDocuments({
      jobId: job._id,
      createdBy: req.user!.id,
    });

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job: {
        ...job.toObject(),
        applicants,
      },
    });
  } catch (error) {
    console.error("Update job error:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Unable to update job",
    });
  }
}

// DELETE JOB
export async function deleteJob(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
      return;
    }

    const job = await Job.findOne({
      _id: id,
      createdBy: req.user!.id,
    });

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Job not found",
      });
      return;
    }

    // Preserve candidates and interviews, but remove this job reference.
    await Candidate.updateMany(
      {
        jobId: job._id,
        createdBy: req.user!.id,
      },
      {
        $set: { jobId: null },
      },
    );

    await Interview.updateMany(
      {
        jobId: job._id,
        createdBy: req.user!.id,
      },
      {
        $set: { jobId: null },
      },
    );

    await job.deleteOne();

    res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    console.error("Delete job error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete job",
    });
  }
}
