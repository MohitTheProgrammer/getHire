import api from "./api";
import type { Interview } from "../types/interview";

interface PopulatedCandidate {
  _id: string;
  name: string;
  email: string;
  role: string;
}

interface PopulatedJob {
  _id: string;
  title: string;
}

interface InterviewApiResponse {
  _id: string;
  candidateId: PopulatedCandidate | string;
  jobId: PopulatedJob | string | null;
  round: Interview["round"];
  interviewer: string;
  interviewerEmail: string;
  date: string;
  time: string;
  duration: number;
  mode: Interview["mode"];
  meetingLink?: string;
  location?: string;
  status: Interview["status"];
  rating: number | null;
  feedback?: string;
}

interface InterviewsResponse {
  success: boolean;
  interviews: InterviewApiResponse[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

interface InterviewResponse {
  success: boolean;
  interview: InterviewApiResponse;
}

function mapInterview(data: InterviewApiResponse): Interview {
  const candidate =
    typeof data.candidateId === "string" ? null : data.candidateId;

  const job =
    typeof data.jobId === "string" || data.jobId === null ? null : data.jobId;

  return {
    id: data._id,
    jobId: job?._id ?? null,
    candidateId:
      typeof data.candidateId === "string"
        ? data.candidateId
        : data.candidateId._id,
    candidateName: candidate?.name ?? "Unknown candidate",
    candidateEmail: candidate?.email ?? "",
    jobTitle: job?.title ?? "Unassigned job",
    round: data.round,
    interviewer: data.interviewer,
    interviewerEmail: data.interviewerEmail,
    date: new Date(data.date).toISOString().slice(0, 10),
    time: data.time,
    duration: data.duration,
    mode: data.mode,
    meetingLink: data.meetingLink ?? "",
    location: data.location ?? "",
    status: data.status,
    rating: data.rating,
    feedback: data.feedback ?? "",
  };
}

export async function getInterviews(): Promise<Interview[]> {
  const interviews: InterviewApiResponse[] = [];
  let page = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const response = await api.get<InterviewsResponse>("/interviews", {
      params: { page, limit: 100 },
    });

    interviews.push(...response.data.interviews);
    hasNextPage = response.data.pagination.hasNextPage;
    page += 1;
  }

  return interviews.map(mapInterview);
}

export async function createInterview(
  interview: Interview,
): Promise<Interview> {
  const {
    id: _id,
    candidateName: _candidateName,
    candidateEmail: _candidateEmail,
    jobTitle: _jobTitle,
    status: _status,
    rating: _rating,
    feedback: _feedback,
    ...payload
  } = interview;

  const response = await api.post<InterviewResponse>("/interviews", payload);

  return mapInterview(response.data.interview);
}

export async function updateInterview(
  id: string,
  interview: Partial<Interview>,
): Promise<Interview> {
  const {
    id: _id,
    candidateName: _candidateName,
    candidateEmail: _candidateEmail,
    jobTitle: _jobTitle,
    ...payload
  } = interview;

  const response = await api.put<InterviewResponse>(
    `/interviews/${id}`,
    payload,
  );

  return mapInterview(response.data.interview);
}

export async function deleteInterview(id: string): Promise<void> {
  await api.delete(`/interviews/${id}`);
}
