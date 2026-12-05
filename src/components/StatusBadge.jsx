const STATUS_STYLES = {
  Scheduled: 'status-scheduled',
  Completed: 'status-completed',
  Cancelled: 'status-cancelled',
  Available: 'status-available',
  'On Leave': 'status-on-leave',
}

export default function StatusBadge({ status }) {
  if (!status) return null
  const className = STATUS_STYLES[status] || 'status-scheduled'
  return (
    <span className={`status-badge ${className}`}>
      <span className="dot" aria-hidden="true" />
      {status}
    </span>
  )
}
