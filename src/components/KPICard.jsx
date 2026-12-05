export default function KPICard({ icon, label, value, hint, accentStyle }) {
  return (
    <div className="kpi-card">
      <div className="kpi-icon" style={accentStyle}>
        {icon}
      </div>
      <div>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value}</div>
        {hint && <div className="kpi-hint">{hint}</div>}
      </div>
    </div>
  )
}
