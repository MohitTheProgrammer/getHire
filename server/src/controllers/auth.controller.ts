import type { Request, Response } from "express";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { name, email, password, company } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
      return;
    }

    if (typeof password !== "string" || password.length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      company,
      role: "recruiter",
    });

    const token = generateToken(user._id.toString());

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        company: user.company,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to register user",
    });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const token = generateToken(user._id.toString());

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        company: user.company,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to login",
    });
  }
}

export async function getMe(req: Request, res: Response): Promise<void> {
  try {
    const user = await User.findById(req.user?.id);

    if (!user || !user.isActive) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        jobTitle: user.jobTitle,
        company: user.company,
        role: user.role,
        avatar: user.avatar,
        companyDetails: user.companyDetails,
        preferences: user.preferences,
        notifications: user.notifications,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch profile",
    });
  }
}

const allowedPreferences = [
  "language",
  "timezone",
  "dateFormat",
  "theme",
] as const;

const allowedNotifications = [
  "newApplications",
  "interviewReminders",
  "candidateUpdates",
  "productUpdates",
  "emailNotifications",
] as const;

const allowedCompanyDetails = [
  "website",
  "industry",
  "size",
  "location",
] as const;

// UPDATE PROFILE
export async function updateProfile(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { name, email, phone, jobTitle, company } = req.body;

    const updates: Record<string, unknown> = {};

    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length < 2) {
        res.status(400).json({
          success: false,
          message: "Name must contain at least 2 characters",
        });
        return;
      }

      updates.name = name.trim();
    }

    if (email !== undefined) {
      if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) {
        res.status(400).json({
          success: false,
          message: "Please provide a valid email",
        });
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.user!.id },
      });

      if (existingUser) {
        res.status(409).json({
          success: false,
          message: "This email is already in use",
        });
        return;
      }

      updates.email = normalizedEmail;
    }

    if (phone !== undefined) {
      if (typeof phone !== "string" || phone.length > 25) {
        res.status(400).json({
          success: false,
          message: "Invalid phone number",
        });
        return;
      }

      updates.phone = phone.trim();
    }

    if (jobTitle !== undefined) {
      if (typeof jobTitle !== "string" || jobTitle.length > 80) {
        res.status(400).json({
          success: false,
          message: "Invalid job title",
        });
        return;
      }

      updates.jobTitle = jobTitle.trim();
    }

    if (company !== undefined) {
      if (typeof company !== "string" || company.length > 100) {
        res.status(400).json({
          success: false,
          message: "Invalid company name",
        });
        return;
      }

      updates.company = company.trim();
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({
        success: false,
        message: "No valid profile fields provided",
      });
      return;
    }

    const user = await User.findByIdAndUpdate(
      req.user!.id,
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        jobTitle: user.jobTitle,
        company: user.company,
        role: user.role,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update profile",
    });
  }
}

// UPDATE COMPANY, PREFERENCES AND NOTIFICATIONS
export async function updateSettings(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { companyDetails, preferences, notifications } = req.body;

    const updates: Record<string, unknown> = {};

    if (companyDetails !== undefined) {
      if (
        !companyDetails ||
        typeof companyDetails !== "object" ||
        Array.isArray(companyDetails)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid company details",
        });
        return;
      }

      for (const field of Object.keys(companyDetails)) {
        if (
          !allowedCompanyDetails.includes(
            field as (typeof allowedCompanyDetails)[number],
          )
        ) {
          res.status(400).json({
            success: false,
            message: `Invalid company field: ${field}`,
          });
          return;
        }
      }

      for (const field of allowedCompanyDetails) {
        if (companyDetails[field] !== undefined) {
          if (typeof companyDetails[field] !== "string") {
            res.status(400).json({
              success: false,
              message: `Invalid company field: ${field}`,
            });
            return;
          }

          updates[`companyDetails.${field}`] = companyDetails[field].trim();
        }
      }
    }

    if (preferences !== undefined) {
      if (
        !preferences ||
        typeof preferences !== "object" ||
        Array.isArray(preferences)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid preferences",
        });
        return;
      }

      for (const field of Object.keys(preferences)) {
        if (
          !allowedPreferences.includes(
            field as (typeof allowedPreferences)[number],
          )
        ) {
          res.status(400).json({
            success: false,
            message: `Invalid preference: ${field}`,
          });
          return;
        }
      }

      if (
        preferences.theme !== undefined &&
        !["Dark", "Light", "System"].includes(preferences.theme)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid theme",
        });
        return;
      }

      for (const field of allowedPreferences) {
        if (preferences[field] !== undefined) {
          if (typeof preferences[field] !== "string") {
            res.status(400).json({
              success: false,
              message: `Invalid preference: ${field}`,
            });
            return;
          }

          updates[`preferences.${field}`] = preferences[field];
        }
      }
    }

    if (notifications !== undefined) {
      if (
        !notifications ||
        typeof notifications !== "object" ||
        Array.isArray(notifications)
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid notification settings",
        });
        return;
      }

      for (const field of Object.keys(notifications)) {
        if (
          !allowedNotifications.includes(
            field as (typeof allowedNotifications)[number],
          )
        ) {
          res.status(400).json({
            success: false,
            message: `Invalid notification setting: ${field}`,
          });
          return;
        }
      }

      for (const field of allowedNotifications) {
        if (notifications[field] !== undefined) {
          if (typeof notifications[field] !== "boolean") {
            res.status(400).json({
              success: false,
              message: `Invalid notification setting: ${field}`,
            });
            return;
          }

          updates[`notifications.${field}`] = notifications[field];
        }
      }
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({
        success: false,
        message: "No settings provided",
      });
      return;
    }

    const user = await User.findByIdAndUpdate(
      req.user!.id,
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      settings: {
        companyDetails: user.companyDetails,
        preferences: user.preferences,
        notifications: user.notifications,
      },
    });
  } catch (error) {
    console.error("Update settings error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update settings",
    });
  }
}

// CHANGE PASSWORD
export async function changePassword(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { currentPassword, newPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Current and new passwords are required",
      });
      return;
    }

    if (newPassword.length < 8) {
      res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters",
      });
      return;
    }

    const user = await User.findById(req.user!.id).select("+password");

    if (!user || !user.isActive) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    const matches = await bcrypt.compare(currentPassword, user.password);

    if (!matches) {
      res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
      return;
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change password error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to change password",
    });
  }
}
