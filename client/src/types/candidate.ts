export type CandidateStatus =
  | "Applied"
  | "Screening"
  | "Shortlisted"
  | "Interview"
  | "Hired"
  | "Rejected";

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  company: string;
  experience: number;
  location: string;
  status: CandidateStatus;
  appliedDate: string;
  avatar: string;
  skills: string[];
  matchScore: number;
  resume?: string;
  jobId?: string;
}
