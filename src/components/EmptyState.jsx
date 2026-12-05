import { Inbox } from 'lucide-react'

export default function EmptyState({ title, message, action }) {
  return (
    <div className="state-block">
      <div className="state-icon">
        <Inbox size={24} />
      </div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  )
}
