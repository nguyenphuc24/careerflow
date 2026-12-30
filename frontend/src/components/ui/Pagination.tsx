import { pageItems } from '../../lib/pagination'
import { Button } from './Button'

type PaginationProps = { page: number; totalPages: number; onPageChange: (page: number) => void }

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Phân trang" className="flex flex-wrap items-center justify-center gap-1.5 tabular-nums">
      <Button variant="secondary" locked={page <= 1} onClick={() => onPageChange(page - 1)}>
        Trước
      </Button>
      {pageItems(page, totalPages).map((item, index) =>
        item === null ? (
          <span key={`gap-${index}`} className="px-1 text-muted">
            …
          </span>
        ) : (
          <Button
            key={item}
            variant={item === page ? 'primary' : 'secondary'}
            aria-label={`Trang ${item}`}
            aria-current={item === page ? 'page' : undefined}
            onClick={() => item !== page && onPageChange(item)}
          >
            {item}
          </Button>
        ),
      )}
      <Button variant="secondary" locked={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        Sau
      </Button>
    </nav>
  )
}
