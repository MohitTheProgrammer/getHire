import mongoose, { Schema, type InferSchemaType } from "mongoose";

const candidateSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Candidate name is required"],
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Candidate email is required"],
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    role: {
      type: String,
      required: true,
      trim: true,
    },

    company: {
      type: String,
      trim: true,
      default: "Not specified",
    },

    experience: {
      type: Number,
      min: 0,
      default: 0,
    },

    location: {
      type: String,
      trim: true,
      default: "Not specified",
    },

    status: {
      type: String,
      enum: [
        "Applied",
        "Screening",
        "Shortlisted",
        "Interview",
        "Hired",
        "Rejected",
      ],
      default: "Applied",
    },

    appliedDate: {
      type: Date,
      default: Date.now,
    },

    avatar: {
      type: String,
      default: "",
    },

    skills: {
      type: [String],
      default: [],
    },

    matchScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    resume: {
      type: String,
      default: "",
    },

    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      default: null,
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

// Common query indexes
candidateSchema.index({ createdBy: 1, status: 1 });
candidateSchema.index({ createdBy: 1, email: 1 });
candidateSchema.index({ createdBy: 1, appliedDate: -1 });

export type CandidateDocument = InferSchemaType<typeof candidateSchema>;

const Candidate = mongoose.model("Candidate", candidateSchema);

export default Candidate;
