import { PieChart, Pie, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';

function StatusPieChart({ data, totalTasks }) {
  return (
    <article className="chart-card" aria-label="Task status distribution chart">
      <div className="chart-card__header">
        <div>
          <h3 className="chart-card__title">Task Status Distribution</h3>
          <p className="chart-card__subtitle">
            Share of tasks across New, Accepted, Completed, and Failed
          </p>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="chart-empty-state">
          <PieChartIcon size={26} />
          <p>No task data matches the current filters.</p>
        </div>
      ) : (
        <div className="chart-card__body">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="48%"
                innerRadius={58}
                outerRadius={94}
                paddingAngle={3}
                strokeWidth={2}
                stroke="#ffffff"
              />
              <Tooltip
                formatter={(value, name) => {
                  const pct = totalTasks > 0 ? Math.round((value / totalTasks) * 100) : 0;
                  return [`${value} tasks (${pct}%)`, name];
                }}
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
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
}

export default StatusPieChart;
