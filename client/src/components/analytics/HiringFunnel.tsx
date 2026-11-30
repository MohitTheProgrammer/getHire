import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface HiringFunnelProps {
  data: {
    stage: string;
    candidates: number;
  }[];
}

const HiringFunnel = ({ data }: HiringFunnelProps) => {
  return (
    <section className="rounded-2xl border border-zinc-800 bg-[#111114] p-5">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white">
          Hiring Funnel
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Candidate distribution across hiring stages
        </p>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
          >
            <CartesianGrid
              stroke="#27272a"
              strokeDasharray="3 3"
              horizontal={false}
            />

            <XAxis
              type="number"
              allowDecimals={false}
              stroke="#71717a"
              tick={{ fill: "#a1a1aa", fontSize: 12 }}
            />

            <YAxis
              type="category"
              dataKey="stage"
              width={100}
              stroke="#71717a"
              tick={{ fill: "#a1a1aa", fontSize: 12 }}
            />

            <Tooltip
              cursor={{ fill: "#27272a", opacity: 0.4 }}
              contentStyle={{
                background: "#18181b",
                border: "1px solid #3f3f46",
                borderRadius: "12px",
                color: "#fff",
              }}
            />

            <Bar
              dataKey="candidates"
              fill="#8b5cf6"
              radius={[0, 6, 6, 0]}
              barSize={22}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default HiringFunnel;