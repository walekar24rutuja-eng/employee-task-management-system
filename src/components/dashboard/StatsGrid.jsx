import { Sparkles, Clock3, CheckCircle2, AlertCircle } from 'lucide-react';
import StatCard from './StatCard';
import './StatsGrid.css';

function StatsGrid({ tasks }) {
  const countByStatus = (status) => tasks.filter((task) => task.status === status).length;

  const stats = [
    {
      id: 'new',
      label: 'New Tasks',
      count: countByStatus('New'),
      helperText: 'Awaiting employee acceptance',
      icon: Sparkles,
      variant: 'new',
    },
    {
      id: 'accepted',
      label: 'Accepted',
      count: countByStatus('Accepted'),
      helperText: 'Currently in progress',
      icon: Clock3,
      variant: 'accepted',
    },
    {
      id: 'completed',
      label: 'Completed',
      count: countByStatus('Completed'),
      helperText: 'Successfully delivered',
      icon: CheckCircle2,
      variant: 'completed',
    },
    {
      id: 'failed',
      label: 'Failed',
      count: countByStatus('Failed'),
      helperText: 'Requires admin review',
      icon: AlertCircle,
      variant: 'failed',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Task statistics">
      {stats.map((stat) => (
        <StatCard
          key={stat.id}
          label={stat.label}
          count={stat.count}
          helperText={stat.helperText}
          icon={stat.icon}
          variant={stat.variant}
        />
      ))}
    </section>
  );
}

export default StatsGrid;
