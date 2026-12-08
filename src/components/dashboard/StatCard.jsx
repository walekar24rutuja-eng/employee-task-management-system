function StatCard({ label, count, helperText, icon: Icon, variant }) {
  return (
    <article className={`stat-card stat-card--${variant}`}>
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        <div className={`stat-card__icon stat-card__icon--${variant}`}>
          <Icon size={18} strokeWidth={2.1} />
        </div>
      </div>

      <div className="stat-card__value">{count}</div>
      <p className="stat-card__helper">{helperText}</p>
    </article>
  );
}

export default StatCard;
