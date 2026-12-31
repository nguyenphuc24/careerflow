import { Dialog, Tabs } from 'radix-ui'
import { useRef, useState, type ReactNode } from 'react'
import { useBlocker } from 'react-router'
import {
  applicationEventsPath,
  applicationPath,
  archiveApplication,
  changeApplicationStatus,
  restoreApplication,
  type Application,
  type ApplicationEvent,
  type ApplicationInput,
  type ApplicationStatus,
} from '../../../api/applications'
import { sessionToast } from '../../../api/auth'
import { errorMessage } from '../../../api/http'
import { jobPath, type Job } from '../../../api/jobs'
import { restoreItem } from '../../../api/restore'
import { useGet } from '../../../api/useGet'
import {
  hasDraft,
  isNotFound,
  isSameDetail,
  isStale,
  statusErrorMessage,
  statusOptions,
} from '../../../lib/applicationDetail'
import { useChanged } from '../../../lib/changed'
import { formatDate } from '../../../lib/date'
import { websiteHref } from '../../../lib/form'
import { applicationStatuses } from '../../../lib/status'
import { useRun } from '../../../lib/useRun'
import { Avatar } from '../../ui/Avatar'
import { Button } from '../../ui/Button'
import { ConfirmDialog } from '../../ui/ConfirmDialog'
import { dialogClass, overlayClass } from '../../ui/Dialog'
import { EmptyState } from '../../ui/EmptyState'
import { ErrorState } from '../../ui/ErrorState'
import { Icon } from '../../ui/Icon'
import { Select } from '../../ui/Select'
import { Skeleton } from '../../ui/Skeleton'
import { StatusPill } from '../../ui/StatusPill'
import { DiscardDialog } from './DiscardDialog'
import { EditApplication } from './EditApplication'
import { Notes } from './Notes'
import { CompanyInfo, Documents, Overview, PanelHeading, Timeline, type Query } from './Panels'
import { useKept } from './useKept'

const goneMessage = 'Hồ sơ này không còn tồn tại.'

const tabs = [
  { value: 'overview', label: 'Tổng quan', icon: 'list_alt' },
  { value: 'company', label: 'Công ty', icon: 'info' },
  { value: 'notes', label: 'Ghi chú', icon: 'sticky_note_2' },
  { value: 'documents', label: 'Tài liệu', icon: 'description' },
]

type ApplicationDetailProps = {
  id: string
  /** Đóng khung bằng cách đổi URL: nội dung chưa lưu được hỏi lại ở bước chuyển URL, nên Back cũng được hỏi. */
  onClose: () => void
  /** Đưa focus về nơi đã mở khung. */
  onReturnFocus: () => void
  /** Hồ sơ vừa đổi, danh sách phía sau cần tải lại. */
  onChanged: () => void
}

export function ApplicationDetail({ id, onClose, onReturnFocus, onChanged }: ApplicationDetailProps) {
  return (
    <Dialog.Root open onOpenChange={onClose}>
      <Dialog.Portal>
        <Dialog.Overlay className={overlayClass} />
        <Dialog.Content
          aria-describedby={undefined}
          // Bấm nhầm ra ngoài không làm mất nội dung đang nhập.
          onInteractOutside={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            onReturnFocus()
          }}
          className={`${dialogClass} max-w-5xl gap-0! p-0!`}
        >
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-card px-6 py-4">
            <Dialog.Title className="font-heading text-xl font-semibold">Chi tiết hồ sơ</Dialog.Title>
            <Dialog.Close
              aria-label="Đóng"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-subtle hover:text-ink"
            >
              <Icon name="close" className="text-[20px]" />
            </Dialog.Close>
          </div>
          <DetailLoader key={id} id={id} onClose={onClose} onChanged={onChanged} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

type LoaderProps = Pick<ApplicationDetailProps, 'id' | 'onClose' | 'onChanged'>

function DetailLoader({ id, onClose, onChanged }: LoaderProps) {
  const application = useKept<Application>(applicationPath(id))
  const events = useGet<{ data: ApplicationEvent[] }>(applicationEventsPath(id))
  const { data, setData, error, loading, reload } = application

  function refresh() {
    reload()
    events.reload()
  }
  // "Khôi phục" và "Hoàn tác" báo qua đây.
  useChanged(refresh)

  const gone = isNotFound(error)
  const backButton = (
    <Button
      onClick={() => {
        onChanged()
        onClose()
      }}
    >
      Về danh sách hồ sơ
    </Button>
  )

  if (!data) {
    if (loading) {
      return (
        <div role="status" className="p-6">
          <span className="sr-only">Đang tải hồ sơ...</span>
          <Skeleton className="h-96" />
        </div>
      )
    }
    if (gone) {
      return (
        <div role="alert">
          <EmptyState icon="search_off" message={goneMessage} action={backButton} />
        </div>
      )
    }
    return <ErrorState message={errorMessage(error)} onRetry={reload} />
  }

  return (
    <>
      {!loading && Boolean(error) && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-danger-soft px-6 py-3 text-[13px]/[18px] text-on-danger-soft"
        >
          <p>{gone ? goneMessage : `Chưa tải lại được hồ sơ, thông tin dưới đây có thể đã cũ. ${errorMessage(error)}`}</p>
          {gone ? backButton : <Button onClick={refresh}>Thử lại</Button>}
        </div>
      )}
      <DetailBody
        application={data}
        loading={loading}
        error={error}
        events={events}
        onRefresh={refresh}
        onUpdated={(updated) => {
          setData(updated)
          // Lấy lịch sử mới, và thay cho lần tải cũ có thể đang chạy.
          refresh()
          onChanged()
        }}
        onClose={onClose}
        onChanged={onChanged}
      />
    </>
  )
}

type BodyProps = Omit<LoaderProps, 'id'> & {
  application: Application
  loading: boolean
  error: unknown
  events: Query<{ data: ApplicationEvent[] }>
  onRefresh: () => void
  onUpdated: (application: Application) => void
}

function DetailBody(props: BodyProps) {
  const { application, loading, error, events, onRefresh, onUpdated, onClose, onChanged } = props
  const { id, job, company, status, archived_at } = application
  const [tab, setTab] = useState('overview')
  const [message, setMessage] = useState<string>()
  /** Trạng thái đang gửi, hiện ngay trong ô chọn. */
  const [nextStatus, setNextStatus] = useState<ApplicationStatus>()
  const [edit, setEdit] = useState<{ unsaved?: Partial<ApplicationInput> }>()
  const { pending, run } = useRun()
  const [notify] = useState(sessionToast)
  const rootRef = useRef<HTMLDivElement>(null)
  const editButtonRef = useRef<HTMLButtonElement>(null)
  const jobQuery = useGet<Job>(jobPath(job.id))
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    // Trang phía sau tự sửa URL, ví dụ về trang cuối, thì khung vẫn mở nên không hỏi.
    if (isSameDetail(currentLocation, nextLocation)) return false
    // Form sửa nằm ở dialog khác trong DOM nên tìm trên cả trang.
    return Boolean(edit?.unsaved) || hasDraft(document)
  })

  const archived = archived_at !== null
  const name = `hồ sơ ${job.title}`
  const sourceUrl = websiteHref(jobQuery.data?.url ?? null)

  function handleStatus(next: ApplicationStatus) {
    void run(async () => {
      setMessage(undefined)
      setNextStatus(next)
      try {
        onUpdated(await changeApplicationStatus(application, next))
        notify(`Đã chuyển sang ${applicationStatuses[next].label}.`)
      } catch (reason) {
        if (isStale(reason)) {
          onRefresh()
          onChanged()
        }
        const text = statusErrorMessage(reason)
        // Khung đã đóng thì không còn chỗ hiện lỗi.
        if (rootRef.current) setMessage(text)
        else notify(text)
      } finally {
        setNextStatus(undefined)
      }
    })
  }

  function handleArchive() {
    return run(async () => {
      try {
        await archiveApplication(id)
        notify(`Đã lưu trữ ${name}.`, {
          label: 'Hoàn tác',
          onClick: () => void restoreItem(name, () => restoreApplication(id)),
        })
      } catch (reason) {
        if (!isNotFound(reason)) {
          // Hộp xác nhận đã bị gỡ cùng khung thì không còn chỗ hiện lỗi.
          if (!rootRef.current) notify(`Chưa lưu trữ được ${name}. ${errorMessage(reason)}`)
          throw reason
        }
        notify(goneMessage)
      }
      onChanged()
      // Đã đóng bằng Back thì không đổi URL của trang đang xem.
      if (rootRef.current) onClose()
    })
  }

  return (
    <div ref={rootRef}>
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-6 py-5">
        <div className="flex min-w-0 flex-1 basis-72 items-start gap-4">
          <Avatar id={company.id} name={company.name} className="size-14 rounded-md! text-xl" />
          <div className="flex min-w-0 flex-col gap-1.5">
            <h3 className="font-heading text-base font-semibold wrap-anywhere">{job.title}</h3>
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]/[18px] text-ink-2">
              <Fact icon="apartment">{company.name}</Fact>
              {company.location && <Fact icon="location_on">{company.location}</Fact>}
              {job.salary && <Fact icon="payments">Mức lương: {job.salary}</Fact>}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:items-end">
          <div className="flex flex-wrap items-center gap-2">
            {sourceUrl && (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 text-xs font-medium text-primary hover:underline"
              >
                Xem tin gốc
                <span className="sr-only"> (mở trong thẻ mới)</span>
              </a>
            )}
            {archived ? (
              <Button locked={pending} onClick={() => void run(() => restoreItem(name, () => restoreApplication(id)))}>
                {pending ? 'Đang gửi...' : 'Khôi phục'}
              </Button>
            ) : (
              <>
                <ConfirmDialog
                  trigger={
                    <Button
                      variant="secondary"
                      className="border-error! text-error!"
                      locked={pending}
                      onClick={(event) => {
                        setMessage(undefined)
                        if (!hasDraft(document)) return
                        // Chặn hộp xác nhận: hồ sơ đã lưu trữ thì không lưu được ghi chú đang viết.
                        event.preventDefault()
                        setTab('notes')
                        setMessage('Bạn còn ghi chú chưa lưu. Lưu hoặc xoá phần đang viết trước khi lưu trữ hồ sơ.')
                      }}
                    >
                      Lưu trữ
                    </Button>
                  }
                  title={`Lưu trữ ${name}?`}
                  description="Hồ sơ sẽ không còn trong danh sách. Lịch sử trạng thái và ghi chú vẫn được giữ nguyên."
                  confirmLabel="Lưu trữ hồ sơ"
                  pending={pending}
                  onConfirm={handleArchive}
                />
                <Button
                  ref={editButtonRef}
                  variant="secondary"
                  className="border-primary! text-primary!"
                  locked={pending}
                  onClick={() => {
                    setMessage(undefined)
                    setEdit({})
                  }}
                >
                  Chỉnh sửa
                  <Icon name="edit" className="text-[16px]" />
                </Button>
              </>
            )}
          </div>
          {application.allowed_transitions.length > 0 ? (
            <Select
              label="Trạng thái hồ sơ"
              value={nextStatus ?? status}
              options={statusOptions(application)}
              locked={pending}
              onChange={(next) => handleStatus(next as ApplicationStatus)}
            />
          ) : (
            <>
              <StatusPill {...applicationStatuses[status]} />
              {!archived && <p className="text-[13px]/[18px] text-muted">Trạng thái này không chuyển tiếp được.</p>}
            </>
          )}
          <p className="text-[13px]/[18px] text-muted tabular-nums">Thêm vào {formatDate(application.created_at)}.</p>
        </div>

        {archived && (
          <p className="w-full rounded-md bg-warning-soft px-3 py-2 text-[13px]/[18px] text-on-warning-soft">
            Hồ sơ đã được lưu trữ ngày {formatDate(archived_at)} nên chỉ xem được. Khôi phục để sửa, đổi trạng thái hoặc
            thêm ghi chú.
          </p>
        )}
        {message && (
          <p role="alert" className="w-full rounded-md bg-danger-soft px-3 py-2 text-[13px]/[18px] text-on-danger-soft">
            {message}
          </p>
        )}
      </div>

      <Tabs.Root
        value={tab}
        onValueChange={setTab}
        orientation="vertical"
        className="grid grid-cols-1 divide-y divide-border md:grid-cols-12 md:divide-x md:divide-y-0"
      >
        <Tabs.List aria-label="Nội dung hồ sơ" className="flex min-w-0 flex-col gap-1 p-3 md:col-span-3">
          {tabs.map(({ value, label, icon }) => (
            <Tabs.Trigger
              key={value}
              value={value}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-left text-xs font-medium text-ink-2 transition-colors hover:bg-subtle data-[state=active]:bg-primary-soft data-[state=active]:text-primary"
            >
              <Icon name={icon} />
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <div className="min-w-0 p-6 md:col-span-5">
          <Tabs.Content value="overview" className="flex flex-col gap-4">
            <Overview application={application} job={jobQuery} />
          </Tabs.Content>
          <Tabs.Content value="company" className="flex flex-col items-start gap-4">
            <CompanyInfo company={company} />
          </Tabs.Content>
          {/* Luôn giữ trong cây để đổi tab không mất ghi chú đang viết. */}
          <Tabs.Content value="notes" forceMount className="flex flex-col gap-4 data-[state=inactive]:hidden">
            <PanelHeading>Ghi chú hồ sơ</PanelHeading>
            <Notes applicationId={id} readOnly={archived} />
          </Tabs.Content>
          <Tabs.Content value="documents" className="flex flex-col gap-4">
            <Documents application={application} />
          </Tabs.Content>
        </div>

        <section aria-labelledby="application-timeline" className="flex min-w-0 flex-col gap-4 p-6 md:col-span-4">
          <h3 id="application-timeline" className="font-heading text-xl font-semibold">
            Dòng thời gian
          </h3>
          <Timeline events={events} />
        </section>
      </Tabs.Root>

      {edit && (
        <EditApplication
          application={application}
          loading={loading}
          error={error}
          onReload={onRefresh}
          unsaved={edit.unsaved}
          onConflict={(changes) => {
            // Gộp để 409 lần sau không xoá phần chưa lưu của lần trước.
            setEdit((current) => ({ unsaved: { ...current?.unsaved, ...changes } }))
            onRefresh()
            onChanged()
          }}
          onSaved={(updated) => {
            setEdit(undefined)
            onUpdated(updated)
            notify(`Đã lưu ${name}.`)
          }}
          onClose={() => setEdit(undefined)}
          onReturnFocus={() => editButtonRef.current?.focus()}
        />
      )}
      {blocker.state === 'blocked' && (
        <DiscardDialog onKeep={() => blocker.reset()} onDiscard={() => blocker.proceed()} />
      )}
    </div>
  )
}

function Fact({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <li className="flex min-w-0 items-center gap-1.5">
      <Icon name={icon} className="text-[16px] text-muted" />
      <span className="min-w-0 wrap-anywhere tabular-nums">{children}</span>
    </li>
  )
}
