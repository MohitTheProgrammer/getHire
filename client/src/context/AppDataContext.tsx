import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import { initialCandidates } from "../data/candidates";
import { initialJobs } from "../data/jobs";
import { initialInterviews } from "../data/interviews";

import type { Candidate } from "../types/candidate";
import type { Job } from "../types/job";
import type { Interview } from "../types/interview";

interface AppDataContextType {
  candidates: Candidate[];
  setCandidates: Dispatch<SetStateAction<Candidate[]>>;

  jobs: Job[];
  setJobs: Dispatch<SetStateAction<Job[]>>;

  interviews: Interview[];
  setInterviews: Dispatch<SetStateAction<Interview[]>>;
}

const AppDataContext = createContext<AppDataContextType | undefined>(
  undefined
);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [candidates, setCandidates] =
    useState<Candidate[]>(initialCandidates);

  const [jobs, setJobs] = useState<Job[]>(initialJobs);

  const [interviews, setInterviews] =
    useState<Interview[]>(initialInterviews);

  return (
    <AppDataContext.Provider
      value={{
        candidates,
        setCandidates,
        jobs,
        setJobs,
        interviews,
        setInterviews,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

// Context hooks are intentionally exported alongside their provider.
// eslint-disable-next-line react-refresh/only-export-components
export function useAppData() {
  const context = useContext(AppDataContext);

  if (!context) {
    throw new Error("useAppData must be used inside AppDataProvider");
  }

  return context;
}
