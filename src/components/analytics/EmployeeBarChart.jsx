import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3 } from 'lucide-react';

function EmployeeBarChart({ data }) {
  const hasAnyTasks = data.some((item) => item.total > 0);

  return (
    <article className="chart-card" aria-label="Employee task performance chart">
      <div className="chart-card__header">
        <div>
          <h3 className="chart-card__title">Employee Task Performance</h3>
          <p className="chart-card__subtitle">
            Comparison of Completed, Pending (New + Accepted), and Failed tasks
          </p>
        </div>
      </div>

      {data.length === 0 || !hasAnyTasks ? (
        <div className="chart-empty-state">
          <BarChart3 size={26} />
          <p>No employee task activity available for the selected filters.</p>
        </div>
      ) : (
        <div className="chart-card__body">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} margin={{ top: 10, right: 12, left: -14, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="shortName"
                tick={{ fill: '#475569', fontSize: 12 }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#475569', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                  fontSize: '0.84rem',
                }}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{ fontSize: '0.82rem', paddingTop: '8px' }}
              />
              <Bar dataKey="completed" name="Completed" fill="#059669" radius={[6, 6, 0, 0]} />
              <Bar dataKey="pending" name="Pending" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              <Bar dataKey="failed" name="Failed" fill="#dc2626" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
}

export default EmployeeBarChart;
