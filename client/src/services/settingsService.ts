import api from "./api";

// Types
export interface CompanyDetails {
  website: string;
  industry: string;
  size: string;
  location: string;
}

export interface UserPreferences {
  language: string;
  timezone: string;
  dateFormat: string;
  theme: "Dark" | "Light" | "System";
}

export interface UserNotifications {
  newApplications: boolean;
  interviewReminders: boolean;
  candidateUpdates: boolean;
  productUpdates: boolean;
  emailNotifications: boolean;
  jobUpdates: boolean;
}

export interface SettingsUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  company: string;
  role: "admin" | "recruiter";
  avatar: string;
  companyDetails: CompanyDetails;
  preferences: UserPreferences;
  notifications: UserNotifications;
}

export interface UpdateProfilePayload {
  name: string;
  email: string;
  phone: string;
  jobTitle: string;
  company: string;
}

export interface UpdateSettingsPayload {
  companyDetails?: Partial<CompanyDetails>;
  preferences?: Partial<UserPreferences>;
  notifications?: Partial<UserNotifications>;
}

interface UserResponse {
  success: boolean;
  message?: string;
  user: SettingsUser;
}

interface SettingsResponse {
  success: boolean;
  message?: string;
  settings: {
    companyDetails: CompanyDetails;
    preferences: UserPreferences;
    notifications: UserNotifications;
  };
}

// Fetch logged-in user's complete profile and settings
export async function getSettings(): Promise<SettingsUser> {
  const response = await api.get<UserResponse>("/auth/me");
  return response.data.user;
}

// Update personal profile
export async function updateProfile(
  payload: UpdateProfilePayload,
): Promise<SettingsUser> {
  const response = await api.put<UserResponse>("/auth/profile", payload);
  return response.data.user;
}

// Update company details, preferences and notifications
export async function updateSettings(
  payload: UpdateSettingsPayload,
): Promise<SettingsResponse["settings"]> {
  const response = await api.put<SettingsResponse>("/auth/settings", payload);
  return response.data.settings;
}

// Change account password
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  await api.put("/auth/change-password", {
    currentPassword,
    newPassword,
  });
}
