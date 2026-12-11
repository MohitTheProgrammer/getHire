import type { Request, Response } from "express";
import mongoose from "mongoose";

import Interview from "../models/Interview.js";
import Candidate from "../models/Candidate.js";
import Job from "../models/Job.js";
import { createNotification } from "../utils/createNotification.js";

const interviewStatuses = ["Scheduled", "Completed", "Cancelled"] as const;

const interviewModes = ["Video", "In-person", "Phone"] as const;

const interviewRounds = [
  "HR Round",
  "Technical Round",
  "System Design",
  "Managerial Round",
  "Final Round",
] as const;

const allowedFields = [
  "candidateId",
  "jobId",
  "round",
  "interviewer",
  "interviewerEmail",
  "date",
  "time",
  "duration",
  "mode",
  "meetingLink",
  "location",
  "status",
  "rating",
  "feedback",
] as const;

function isValidEnum(value: unknown, values: readonly string[]) {
  return typeof value === "string" && values.includes(value);
}

function isValidDate(value: unknown): boolean {
  return (
    (typeof value === "string" || value instanceof Date) &&
    !Number.isNaN(new Date(value).getTime())
  );
}

async function validateReferences(
  candidateId: unknown,
  jobId: unknown,
  userId: string,
): Promise<string | null> {
  if (
    typeof candidateId !== "string" ||
    !mongoose.isValidObjectId(candidateId)
  ) {
    return "A valid candidate ID is required";
  }

  const candidate = await Candidate.findOne({
    _id: candidateId,
    createdBy: userId,
  });

  if (!candidate) {
    return "Candidate not found";
  }

  if (jobId !== undefined && jobId !== null && jobId !== "") {
    if (typeof jobId !== "string" || !mongoose.isValidObjectId(jobId)) {
      return "Invalid job ID";
    }

    const job = await Job.findOne({
      _id: jobId,
      createdBy: userId,
    });

    if (!job) {
      return "Job not found";
    }
  }

  return null;
}

// CREATE / SCHEDULE INTERVIEW
export async function createInterview(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const {
      candidateId,
      jobId,
      round,
      interviewer,
      interviewerEmail,
      date,
      time,
      duration,
      mode,
      meetingLink,
      location,
    } = req.body;

    if (
      !candidateId ||
      !round ||
      !interviewer ||
      !interviewerEmail ||
      !date ||
      !time ||
      !duration ||
      !mode
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide all required interview fields",
      });
      return;
    }

    if (!isValidEnum(round, interviewRounds)) {
      res.status(400).json({
        success: false,
        message: "Invalid interview round",
      });
      return;
    }

    if (!isValidEnum(mode, interviewModes)) {
      res.status(400).json({
        success: false,
        message: "Invalid interview mode",
      });
      return;
    }

    if (!isValidDate(date)) {
      res.status(400).json({
        success: false,
        message: "Invalid interview date",
      });
      return;
    }

    if (!Number.isFinite(Number(duration)) || Number(duration) <= 0) {
      res.status(400).json({
        success: false,
        message: "Duration must be greater than zero",
      });
      return;
    }

    if (typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
      res.status(400).json({
        success: false,
        message: "Time must use HH:mm format",
      });
      return;
    }

    if (
      typeof interviewerEmail !== "string" ||
      !/^\S+@\S+\.\S+$/.test(interviewerEmail)
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid interviewer email",
      });
      return;
    }

    const referenceError = await validateReferences(
      candidateId,
      jobId,
      req.user!.id,
    );

    if (referenceError) {
      res.status(400).json({
        success: false,
        message: referenceError,
      });
      return;
    }

    const interview = await Interview.create({
      candidateId,
      jobId: jobId || null,
      round,
      interviewer,
      interviewerEmail,
      date: new Date(date),
      time,
      duration,
      mode,
      meetingLink: meetingLink || "",
      location: location || "",
      status: "Scheduled",
      rating: null,
      feedback: "",
      createdBy: req.user!.id,
    });

    const populatedInterview = await Interview.findById(interview._id)
      .populate("candidateId", "name email role")
      .populate("jobId", "title");

    const candidate = await Candidate.findById(candidateId).select("name");

    await createNotification({
      userId: req.user!.id,
      preference: "interviewReminders",
      title: "Interview scheduled",
      description: `An interview has been scheduled with ${candidate?.name ?? "a candidate"} for ${round}.`,
      type: "interview",
      path: "/interviews",
    });

    res.status(201).json({
      success: true,
      message: "Interview scheduled successfully",
      interview: populatedInterview,
    });
  } catch (error) {
    console.error("Create interview error:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Unable to schedule interview",
    });
  }
}

// GET ALL INTERVIEWS
export async function getInterviews(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

    const filter: Record<string, unknown> = {
      createdBy: req.user!.id,
    };

    if (typeof req.query.status === "string" && req.query.status) {
      if (!isValidEnum(req.query.status, interviewStatuses)) {
        res.status(400).json({
          success: false,
          message: "Invalid interview status",
        });
        return;
      }

      filter.status = req.query.status;
    }

    if (typeof req.query.candidateId === "string" && req.query.candidateId) {
      if (!mongoose.isValidObjectId(req.query.candidateId)) {
        res.status(400).json({
          success: false,
          message: "Invalid candidate ID",
        });
        return;
      }

      filter.candidateId = req.query.candidateId;
    }

    if (typeof req.query.dateFrom === "string" && req.query.dateFrom) {
      const dateFrom = new Date(req.query.dateFrom);

      if (Number.isNaN(dateFrom.getTime())) {
        res.status(400).json({
          success: false,
          message: "Invalid start date",
        });
        return;
      }

      filter.date = {
        ...((filter.date as object) || {}),
        $gte: dateFrom,
      };
    }

    if (typeof req.query.dateTo === "string" && req.query.dateTo) {
      const dateTo = new Date(req.query.dateTo);

      if (Number.isNaN(dateTo.getTime())) {
        res.status(400).json({
          success: false,
          message: "Invalid end date",
        });
        return;
      }

      filter.date = {
        ...((filter.date as object) || {}),
        $lte: dateTo,
      };
    }

    const [interviews, total] = await Promise.all([
      Interview.find(filter)
        .populate("candidateId", "name email role")
        .populate("jobId", "title")
        .sort({ date: 1, time: 1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Interview.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      interviews,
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
    console.error("Get interviews error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch interviews",
    });
  }
}

// GET SINGLE INTERVIEW
export async function getInterviewById(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid interview ID",
      });
      return;
    }

    const interview = await Interview.findOne({
      _id: id,
      createdBy: req.user!.id,
    })
      .populate("candidateId", "name email role")
      .populate("jobId", "title");

    if (!interview) {
      res.status(404).json({
        success: false,
        message: "Interview not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      interview,
    });
  } catch (error) {
    console.error("Get interview error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch interview",
    });
  }
}

// UPDATE INTERVIEW
export async function updateInterview(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid interview ID",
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
      updates.round !== undefined &&
      !isValidEnum(updates.round, interviewRounds)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid interview round",
      });
      return;
    }

    if (
      updates.mode !== undefined &&
      !isValidEnum(updates.mode, interviewModes)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid interview mode",
      });
      return;
    }

    if (
      updates.status !== undefined &&
      !isValidEnum(updates.status, interviewStatuses)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid interview status",
      });
      return;
    }

    if (updates.date !== undefined && !isValidDate(updates.date)) {
      res.status(400).json({
        success: false,
        message: "Invalid interview date",
      });
      return;
    }

    if (
      updates.time !== undefined &&
      (typeof updates.time !== "string" ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(updates.time))
    ) {
      res.status(400).json({
        success: false,
        message: "Time must use HH:mm format",
      });
      return;
    }

    if (
      updates.duration !== undefined &&
      (!Number.isFinite(Number(updates.duration)) ||
        Number(updates.duration) <= 0)
    ) {
      res.status(400).json({
        success: false,
        message: "Duration must be greater than zero",
      });
      return;
    }

    if (
      updates.rating !== undefined &&
      updates.rating !== null &&
      (!Number.isFinite(Number(updates.rating)) ||
        Number(updates.rating) < 1 ||
        Number(updates.rating) > 5)
    ) {
      res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
      return;
    }

    const existingInterview = await Interview.findOne({
      _id: id,
      createdBy: req.user!.id,
    });

    if (!existingInterview) {
      res.status(404).json({
        success: false,
        message: "Interview not found",
      });
      return;
    }

    const nextCandidateId =
      updates.candidateId ?? existingInterview.candidateId.toString();

    const nextJobId =
      updates.jobId !== undefined
        ? updates.jobId
        : (existingInterview.jobId?.toString() ?? null);

    const referenceError = await validateReferences(
      nextCandidateId,
      nextJobId,
      req.user!.id,
    );

    if (referenceError) {
      res.status(400).json({
        success: false,
        message: referenceError,
      });
      return;
    }

    const previousStatus = existingInterview.status;

    Object.assign(existingInterview, updates);

    await existingInterview.save();

    if (updates.status !== undefined && updates.status !== previousStatus) {
      const candidate = await Candidate.findById(
        existingInterview.candidateId,
      ).select("name");

      const statusMessages = {
        Scheduled: "Interview scheduled",
        Completed: "Interview completed",
        Cancelled: "Interview cancelled",
      } as const;

      await createNotification({
        userId: req.user!.id,
        preference: "interviewReminders",
        title: statusMessages[existingInterview.status],
        description: `The interview for ${candidate?.name ?? "a candidate"} has been ${existingInterview.status.toLowerCase()}.`,
        type: "interview",
        path: "/interviews",
      });
    }

    const updatedInterview = await Interview.findById(id)
      .populate("candidateId", "name email role")
      .populate("jobId", "title");

    res.status(200).json({
      success: true,
      message: "Interview updated successfully",
      interview: updatedInterview,
    });
  } catch (error) {
    console.error("Update interview error:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Unable to update interview",
    });
  }
}

// DELETE INTERVIEW
export async function deleteInterview(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid interview ID",
      });
      return;
    }

    const interview = await Interview.findOneAndDelete({
      _id: id,
      createdBy: req.user!.id,
    });

    if (!interview) {
      res.status(404).json({
        success: false,
        message: "Interview not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Interview deleted successfully",
    });
  } catch (error) {
    console.error("Delete interview error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete interview",
    });
  }
}
