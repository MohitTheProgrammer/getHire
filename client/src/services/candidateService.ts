import api from "./api";
import type { Candidate } from "../types/candidate";

interface CandidateApiResponse {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  company?: string;
  experience?: number;
  location?: string;
  status: Candidate["status"];
  appliedDate: string;
  avatar?: string;
  skills?: string[];
  matchScore?: number;
  resume?: string;
  jobId?: string | null;
}

interface CandidatesResponse {
  success: boolean;
  candidates: CandidateApiResponse[];
}

interface CandidateResponse {
  success: boolean;
  candidate: CandidateApiResponse;
}

function mapCandidate(data: CandidateApiResponse): Candidate {
  const avatar =
    data.avatar ||
    data.name
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return {
    id: data._id,
    name: data.name,
    email: data.email,
    phone: data.phone ?? "",
    role: data.role,
    company: data.company ?? "Not specified",
    experience: data.experience ?? 0,
    location: data.location ?? "Not specified",
    status: data.status,
    appliedDate: data.appliedDate,
    avatar,
    skills: data.skills ?? [],
    matchScore: data.matchScore ?? 0,
    resume: data.resume,
    jobId: data.jobId ?? undefined,
  };
}

export async function getCandidates(): Promise<Candidate[]> {
  const response = await api.get<CandidatesResponse>("/candidates", {
    params: { page: 1, limit: 100 },
  });

  return response.data.candidates.map(mapCandidate);
}

export async function createCandidate(
  candidate: Candidate,
): Promise<Candidate> {
  const { id: _id, ...payload } = candidate;

  const response = await api.post<CandidateResponse>("/candidates", payload);

  return mapCandidate(response.data.candidate);
}

export async function updateCandidate(
  id: string,
  candidate: Partial<Candidate>,
): Promise<Candidate> {
  const { id: _id, ...payload } = candidate;

  const response = await api.put<CandidateResponse>(
    `/candidates/${id}`,
    payload,
  );

  return mapCandidate(response.data.candidate);
}

export async function deleteCandidate(id: string): Promise<void> {
  await api.delete(`/candidates/${id}`);
}
