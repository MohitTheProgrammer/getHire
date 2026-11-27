
export type JobStatus = "Active" | "Draft" | "Closed";

export type EmploymentType =
  | "Full-time"
  | "Part-time"
  | "Contract"
  | "Internship";

export type WorkMode = "Remote" | "Hybrid" | "On-site";

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  experience: string;
  salaryMin: number;
  salaryMax: number;
  description: string;
  requirements: string[];
  status: JobStatus;
  applicants: number;
  createdAt: string;
}
