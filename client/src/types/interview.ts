
export type InterviewStatus =
  | "Scheduled"
  | "Completed"
  | "Cancelled";

export type InterviewMode =
  | "Video"
  | "In-person"
  | "Phone";

export type InterviewRound =
  | "HR Round"
  | "Technical Round"
  | "System Design"
  | "Managerial Round"
  | "Final Round";

export interface Interview {
   id: string;
  candidateId: string;
  jobId: string | null;
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  round: InterviewRound;
  interviewer: string;
  interviewerEmail: string;
  date: string;
  time: string;
  duration: number;
  mode: InterviewMode;
  meetingLink: string;
  location: string;
  status: InterviewStatus;
  rating: number | null;
  feedback: string;
}
