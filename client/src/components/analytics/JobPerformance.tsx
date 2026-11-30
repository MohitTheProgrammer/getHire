import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface JobPerformanceProps {
  data: {
    job: string;
    applicants: number;
    hired: number;
  }[];
}

const JobPerformance = ({ data }: JobPerformanceProps) => {
  return (
    <section className="rounded-2xl border border-zinc-800 bg-[#111114] p-5">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white">
          Job Performance
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Applications and hires by job position
        </p>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 5, right: 10, left: -15, bottom: 5 }}
          >
            <CartesianGrid
              stroke="#27272a"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis
              dataKey="job"
              stroke="#71717a"
              tick={{ fill: "#a1a1aa", fontSize: 11 }}
            />

            <YAxis
              allowDecimals={false}
              stroke="#71717a"
              tick={{ fill: "#a1a1aa", fontSize: 12 }}
            />

            <Tooltip
              contentStyle={{
                background: "#18181b",
                border: "1px solid #3f3f46",
                borderRadius: "12px",
                color: "#fff",
              }}
            />

            <Legend />

            <Bar
              dataKey="applicants"
              name="Applicants"
              fill="#8b5cf6"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="hired"
              name="Hired"
              fill="#22c55e"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default JobPerformance;