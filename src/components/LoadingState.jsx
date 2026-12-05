import { Loader2 } from 'lucide-react'

export default function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="state-block" role="status" aria-live="polite">
      <Loader2 className="spinner" size={32} />
      <p>{label}</p>
    </div>
  )
}
