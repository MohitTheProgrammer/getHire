import api from "./api";
import type { Job } from "../types/job";

interface JobApiResponse {
  _id: string;
  title: string;
  department: string;
  location: string;
  employmentType: Job["employmentType"];
  workMode: Job["workMode"];
  experience: string;
  salaryMin: number;
  salaryMax: number;
  description: string;
  requirements: string[];
  status: Job["status"];
  applicants: number;
  createdAt: string;
}

interface JobsResponse {
  success: boolean;
  jobs: JobApiResponse[];
}

interface JobResponse {
  success: boolean;
  job: JobApiResponse;
}

function mapJob(data: JobApiResponse): Job {
  return {
    id: data._id,
    title: data.title,
    department: data.department,
    location: data.location,
    employmentType: data.employmentType,
    workMode: data.workMode,
    experience: data.experience,
    salaryMin: data.salaryMin,
    salaryMax: data.salaryMax,
    description: data.description,
    requirements: data.requirements ?? [],
    status: data.status,
    applicants: data.applicants ?? 0,
    createdAt: data.createdAt,
  };
}

export async function getJobs(): Promise<Job[]> {
  const response = await api.get<JobsResponse>("/jobs", {
    params: { page: 1, limit: 100 },
  });

  return response.data.jobs.map(mapJob);
}

export async function createJob(job: Job): Promise<Job> {
  const {
    id: _id,
    applicants: _applicants,
    createdAt: _createdAt,
    ...payload
  } = job;

  const response = await api.post<JobResponse>("/jobs", payload);

  return mapJob(response.data.job);
}

export async function updateJob(id: string, job: Partial<Job>): Promise<Job> {
  const {
    id: _id,
    applicants: _applicants,
    createdAt: _createdAt,
    ...payload
  } = job;

  const response = await api.put<JobResponse>(`/jobs/${id}`, payload);

  return mapJob(response.data.job);
}

export async function deleteJob(id: string): Promise<void> {
  await api.delete(`/jobs/${id}`);
}
