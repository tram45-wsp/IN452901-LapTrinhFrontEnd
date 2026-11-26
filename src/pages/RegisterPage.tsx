import { type ReactNode, useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { Link } from 'react-router'
import { PageContainer } from '../components/PageContainer'
import { clubs, findClub } from '../data'
import { initialRegisterState, registerMemberAction } from '../lib/register-member'

const inputClass =
  'min-h-11 w-full rounded-sm border border-line bg-bg px-3 py-2 focus-visible:border-accent-strong focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-accent/35 aria-invalid:border-danger'

// TODO(ch4-T5): biến form tĩnh này thành form dùng Action của React 19:
//  - const [state, formAction, isPending] = useActionState(registerMemberAction, initialRegisterState)
//  - <form action={formAction} noValidate>; state.status === 'error' → hộp role="alert" + lỗi từng ô
//    (truyền error vào <Field>, đặt aria-invalid trên input), giữ giá trị cũ bằng defaultValue
//  - state.status === 'success' → hiện lời chào thay cho form
//  - Nút gửi tách thành component SubmitButton dùng useFormStatus(): "Đang gửi…" + disabled
export function RegisterPage() {
  const [state, formAction] = useActionState(registerMemberAction, initialRegisterState)

  const errors = state.status === 'error' ? state.errors : {}
  const values = state.status === 'error' ? state.values : undefined

  if (state.status === 'success') {
    const clubName = findClub(state.member.clubId)?.name ?? 'CLB'
    return (
      <PageContainer narrow>
        <section
          role="status"
          className="rounded-lg border border-line bg-surface p-6 shadow-md sm:p-8"
        >
          <h1>Đăng ký thành công</h1>
          <p className="mt-3 text-ink-muted">
            Chào <strong>{state.member.name}</strong> ({state.member.studentId})! Bạn đã đăng ký
            tham gia <strong>{clubName}</strong>. Thông tin xác nhận sẽ được gửi qua{' '}
            <strong>{state.member.email}</strong>.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/events"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-2 font-semibold text-white transition-opacity hover:opacity-90"
            >
              Xem lịch sự kiện
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-line px-6 py-2 font-semibold text-ink transition-colors hover:bg-surface-muted"
            >
              Về trang chủ
            </Link>
          </div>
        </section>
      </PageContainer>
    )
  }

  return (
    <PageContainer narrow>
      <h1>Đăng ký thành viên</h1>
      <p className="mt-3 mb-8 text-lg text-ink-muted">
        Điền thông tin bên dưới. Ô có dấu <span className="text-danger">*</span> là bắt buộc.
      </p>

      <form
        action={formAction}
        noValidate
        className="grid gap-4 rounded-lg border border-line bg-surface p-6 shadow-md sm:p-8"
      >
        {state.status === 'error' && (
          <p
            role="alert"
            className="rounded-sm border border-danger/40 bg-danger/10 px-4 py-3 text-sm font-semibold text-danger"
          >
            {state.message}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id="studentId"
            label="Mã số sinh viên"
            hint="Gồm đúng 10 chữ số."
            error={errors.studentId}
          >
            <input
              id="studentId"
              name="studentId"
              inputMode="numeric"
              maxLength={10}
              autoComplete="off"
              defaultValue={values?.studentId ?? ''}
              aria-invalid={Boolean(errors.studentId)}
              aria-describedby="studentId-msg"
              className={inputClass}
            />
          </Field>

          <Field id="name" label="Họ và tên" error={errors.name}>
            <input
              id="name"
              name="name"
              autoComplete="name"
              defaultValue={values?.name ?? ''}
              aria-invalid={Boolean(errors.name)}
              aria-describedby="name-msg"
              className={inputClass}
            />
          </Field>

          <Field id="email" label="Email" error={errors.email}>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="mssv@sv.dthu.edu.vn"
              defaultValue={values?.email ?? ''}
              aria-invalid={Boolean(errors.email)}
              aria-describedby="email-msg"
              className={inputClass}
            />
          </Field>

          <Field id="clubId" label="Câu lạc bộ muốn tham gia" error={errors.clubId}>
            <select
              key={values?.clubId ?? 'empty'}
              id="clubId"
              name="clubId"
              defaultValue={values?.clubId ?? ''}
              aria-invalid={Boolean(errors.clubId)}
              aria-describedby="clubId-msg"
              className={inputClass}
            >
              <option value="">- Chọn CLB -</option>
              {clubs.map((club) => (
                <option key={club.id} value={club.id}>
                  {club.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <SubmitButton />
      </form>
    </PageContainer>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-11 items-center justify-center justify-self-start rounded-full bg-primary px-6 py-2 font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? 'Đang gửi...' : 'Đăng ký'}
    </button>
  )
}

type FieldProps = {
  id: string
  label: string
  error?: string
  hint?: string
  children: ReactNode
}

// Nhãn + ô nhập + dòng gợi ý/lỗi. Có error thì dòng dưới đổi thành chữ đỏ.
function Field({ id, label, error, hint, children }: FieldProps) {
  return (
    <div className="grid content-start gap-1">
      <label htmlFor={id} className="font-semibold">
        {label} <span className="text-danger">*</span>
      </label>
      {children}
      <small
        id={`${id}-msg`}
        className={error ? 'text-sm font-semibold text-danger' : 'text-sm text-ink-muted'}
      >
        {error ?? hint ?? ''}
      </small>
    </div>
  )
}
