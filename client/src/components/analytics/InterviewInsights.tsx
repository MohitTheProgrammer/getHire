import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface InterviewInsightsProps {
  data: {
    name: string;
    value: number;
  }[];
  averageRating: number | null;
}

const COLORS = ["#8b5cf6", "#22c55e", "#f59e0b"];

const InterviewInsights = ({
  data,
  averageRating,
}: InterviewInsightsProps) => {
  return (
    <section className="rounded-2xl border border-zinc-800 bg-[#111114] p-5">
      <div>
        <h2 className="text-lg font-semibold text-white">
          Interview Insights
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Interview status breakdown
        </p>
      </div>

      <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={4}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip
                contentStyle={{
                  background: "#18181b",
                  border: "1px solid #3f3f46",
                  borderRadius: "12px",
                  color: "#fff",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-4">
          {data.map((item, index) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: COLORS[index % COLORS.length],
                  }}
                />
                <span className="text-sm text-zinc-400">
                  {item.name}
                </span>
              </div>

              <span className="text-sm font-medium text-white">
                {item.value}
              </span>
            </div>
          ))}

          <div className="border-t border-zinc-800 pt-4">
            <p className="text-xs text-zinc-500">
              Average interview rating
            </p>
            <p className="mt-1 text-2xl font-semibold text-white">
              {averageRating === null
                ? "N/A"
                : `${averageRating.toFixed(1)} / 5`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InterviewInsights;