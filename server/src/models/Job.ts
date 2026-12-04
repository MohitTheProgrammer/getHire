import mongoose, { Schema, type InferSchemaType } from "mongoose";

const jobSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
      maxlength: 120,
    },

    department: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    employmentType: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract", "Internship"],
      required: true,
    },

    workMode: {
      type: String,
      enum: ["Remote", "Hybrid", "On-site"],
      required: true,
    },

    experience: {
      type: String,
      required: true,
      trim: true,
    },

    salaryMin: {
      type: Number,
      required: true,
      min: 0,
    },

    salaryMax: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (this: { salaryMin: number }, value: number) {
          return value >= this.salaryMin;
        },
        message:
          "Maximum salary must be greater than or equal to minimum salary",
      },
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    requirements: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: ["Active", "Draft", "Closed"],
      default: "Draft",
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

jobSchema.index({ createdBy: 1, status: 1 });
jobSchema.index({ createdBy: 1, createdAt: -1 });

export type JobDocument = InferSchemaType<typeof jobSchema>;

const Job = mongoose.model("Job", jobSchema);

export default Job;
