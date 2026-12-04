import mongoose, { Schema, type InferSchemaType } from "mongoose";

const interviewSchema = new Schema(
  {
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: "Candidate",
      required: true,
    },

    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      default: null,
    },

    round: {
      type: String,
      enum: [
        "HR Round",
        "Technical Round",
        "System Design",
        "Managerial Round",
        "Final Round",
      ],
      required: true,
    },

    interviewer: {
      type: String,
      required: true,
      trim: true,
    },

    interviewerEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    date: {
      type: Date,
      required: true,
    },

    time: {
      type: String,
      required: true,
      trim: true,
    },

    duration: {
      type: Number,
      required: true,
      min: 1,
      default: 30,
    },

    mode: {
      type: String,
      enum: ["Video", "In-person", "Phone"],
      required: true,
    },

    meetingLink: {
      type: String,
      default: "",
      trim: true,
    },

    location: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      enum: ["Scheduled", "Completed", "Cancelled"],
      default: "Scheduled",
    },

    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },

    feedback: {
      type: String,
      default: "",
      trim: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

interviewSchema.index({ createdBy: 1, date: 1 });
interviewSchema.index({ createdBy: 1, candidateId: 1 });
interviewSchema.index({ createdBy: 1, status: 1 });

export type InterviewDocument = InferSchemaType<typeof interviewSchema>;

const Interview = mongoose.model("Interview", interviewSchema);

export default Interview;
