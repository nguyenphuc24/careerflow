import { Link } from 'react-router'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'

export function NotFound() {
  return (
    <EmptyState
      icon="search_off"
      message="Trang bạn mở không tồn tại hoặc đã được chuyển đi."
      action={
        <Button asChild>
          <Link to="/">Về Tổng quan</Link>
        </Button>
      }
    />
  )
}
