import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  X,
  Users,
  BriefcaseBusiness,
  CalendarDays,
} from "lucide-react";

import { useAppData } from "../../context/AppDataContext";

type SearchResult = {
  id: string;
  title: string;
  subtitle: string;
  type: "Candidate" | "Job" | "Interview";
  path: string;
};

const GlobalSearch = () => {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const navigate = useNavigate();
  const { candidates, jobs, interviews } = useAppData();

  const results = useMemo<SearchResult[]>(() => {
    const search = query.trim().toLowerCase();

    if (!search) return [];

    const candidateResults: SearchResult[] = candidates
      .filter((candidate) =>
        [
          candidate.name,
          candidate.email,
          candidate.role,
          candidate.location,
          candidate.status,
        ].some((value) => value.toLowerCase().includes(search)),
      )
      .map((candidate) => ({
        id: candidate.id,
        title: candidate.name,
        subtitle: `${candidate.role} · ${candidate.email}`,
        type: "Candidate",
        path: "/candidates",
      }));

    const jobResults: SearchResult[] = jobs
      .filter((job) =>
        [job.title, job.department, job.location, job.status].some((value) =>
          value.toLowerCase().includes(search),
        ),
      )
      .map((job) => ({
        id: job.id,
        title: job.title,
        subtitle: `${job.department} · ${job.location}`,
        type: "Job",
        path: "/jobs",
      }));

    const interviewResults: SearchResult[] = interviews
      .filter((interview) =>
        [
          interview.candidateName,
          interview.jobTitle,
          interview.interviewer,
          interview.round,
        ].some((value) => value.toLowerCase().includes(search)),
      )
      .map((interview) => ({
        id: interview.id,
        title: interview.candidateName,
        subtitle: `${interview.round} · ${interview.jobTitle}`,
        type: "Interview",
        path: "/interviews",
      }));

    return [...candidateResults, ...jobResults, ...interviewResults].slice(
      0,
      8,
    );
  }, [query, candidates, jobs, interviews]);

  const openResult = (result: SearchResult) => {
    navigate(result.path, {
      state: { searchId: result.id, searchType: result.type },
    });

    setQuery("");
    setFocused(false);
  };

  const getIcon = (type: SearchResult["type"]) => {
    if (type === "Candidate") return Users;
    if (type === "Job") return BriefcaseBusiness;
    return CalendarDays;
  };

  return (
    <div className="relative w-full max-w-md">
      <div
        className={`flex items-center gap-3 rounded-xl border bg-[var(--surface)] px-3 py-2.5 transition ${
          focused
            ? "border-violet-500"
            : "border-[var(--border)] hover:border-[var(--text-muted)]"
        }`}
      >
        <Search size={17} className="shrink-0 text-[var(--text-muted)]" />

        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setFocused(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setFocused(false);
              setQuery("");
            }

            if (event.key === "Enter" && results.length > 0) {
              openResult(results[0]);
            }
          }}
          placeholder="Search candidates, jobs..."
          className="min-w-0 flex-1 bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X size={15} />
          </button>
        )}

        <kbd className="hidden rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)] sm:block">
          ESC
        </kbd>
      </div>

      {focused && query.trim() && (
        <>
          <button
            type="button"
            aria-label="Close search results"
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setFocused(false)}
          />

          <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            <div className="border-b border-[var(--border)] px-4 py-3">
              <p className="text-xs font-medium text-[var(--text-muted)]">
                SEARCH RESULTS
              </p>
            </div>

            {results.length > 0 ? (
              <div className="max-h-96 overflow-y-auto p-2">
                {results.map((result) => {
                  const Icon = getIcon(result.type);

                  return (
                    <button
                      key={`${result.type}-${result.id}`}
                      type="button"
                      onClick={() => openResult(result)}
                      className="flex w-full items-center gap-3 rounded-lg p-3 text-left transition hover:bg-[var(--surface-hover)]"
                    >
                      <div className="rounded-lg bg-violet-500/10 p-2 text-violet-500">
                        <Icon size={17} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {result.title}
                        </p>
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          {result.subtitle}
                        </p>
                      </div>

                      <span className="text-[10px] text-[var(--text-muted)]">
                        {result.type}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center">
                <Search
                  size={22}
                  className="mx-auto text-[var(--text-muted)]"
                />
                <p className="mt-3 text-sm text-[var(--text-secondary)]">
                  No results found
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Try another name, job title, or keyword.
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default GlobalSearch;
