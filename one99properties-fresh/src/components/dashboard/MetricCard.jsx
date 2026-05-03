export default function MetricCard({ title, value, detail, tone = 'default' }) {
  return (
    <article className={`metric-card metric-${tone}`}>
      <p>{title}</p>
      <strong>{value}</strong>
      <span>{detail}</span>
    </article>
  );
}
