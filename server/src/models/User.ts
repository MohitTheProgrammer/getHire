import mongoose, { Schema, type InferSchemaType } from "mongoose";

const preferencesSchema = new Schema(
  {
    language: { type: String, default: "English" },
    timezone: { type: String, default: "Asia/Kolkata" },
    dateFormat: { type: String, default: "DD/MM/YYYY" },
    theme: {
      type: String,
      enum: ["Dark", "Light", "System"],
      default: "Dark",
    },
  },
  { _id: false },
);

const notificationsSchema = new Schema(
  {
    newApplications: { type: Boolean, default: true },
    interviewReminders: { type: Boolean, default: true },
    candidateUpdates: { type: Boolean, default: true },
    productUpdates: { type: Boolean, default: false },
    emailNotifications: { type: Boolean, default: true },
    jobUpdates: { type: Boolean, default: true },
  },
  { _id: false },
);

const companyDetailsSchema = new Schema(
  {
    website: { type: String, trim: true, default: "" },
    industry: { type: String, trim: true, default: "" },
    size: { type: String, default: "1-10 employees" },
    location: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },

    phone: {
      type: String,
      trim: true,
      default: "",
      maxlength: 25,
    },

    jobTitle: {
      type: String,
      trim: true,
      default: "",
      maxlength: 80,
    },

    company: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    companyDetails: {
      type: companyDetailsSchema,
      default: () => ({}),
    },

    preferences: {
      type: preferencesSchema,
      default: () => ({}),
    },

    notifications: {
      type: notificationsSchema,
      default: () => ({}),
    },

    role: {
      type: String,
      enum: ["admin", "recruiter"],
      default: "recruiter",
    },

    avatar: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

export type UserDocument = InferSchemaType<typeof userSchema>;

const User = mongoose.model("User", userSchema);

export default User;
