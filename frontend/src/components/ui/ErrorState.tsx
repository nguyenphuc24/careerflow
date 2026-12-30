import { Button } from './Button'
import { EmptyState } from './EmptyState'

type ErrorStateProps = { message: string; onRetry: () => void }

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert">
      <EmptyState icon="cloud_off" message={message} action={<Button onClick={onRetry}>Thử lại</Button>} />
    </div>
  )
}
