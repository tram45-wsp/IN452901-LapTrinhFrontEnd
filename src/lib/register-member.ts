// Logic form "Đăng ký thành viên" — tách khỏi component để dễ đọc và dễ test.
// Ch04 chưa có server: lưu vào localStorage và giả lập mạng chậm.

export type MemberInput = {
  studentId: string
  name: string
  email: string
  clubId: string
}

export type FieldErrors = Partial<Record<keyof MemberInput, string>>

export type RegisterState =
  | { status: 'idle' }
  | { status: 'error'; message: string; errors: FieldErrors; values: MemberInput }
  | { status: 'success'; member: MemberInput }

export const initialRegisterState: RegisterState = { status: 'idle' }

export const STORAGE_KEY = 'eduhub-members'

export const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function readStoredMembers(): MemberInput[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as MemberInput[]) : []
  } catch {
    return []
  }
}

// Action cho useActionState: nhận state cũ + FormData, trả state mới.
// TODO(ch4-T5):
//  1. Đọc 4 ô từ formData (studentId, name, email, clubId), cắt khoảng trắng, email viết thường.
//  2. Kiểm tra: MSSV đúng 10 chữ số; họ tên ≥ 2 ký tự; email đúng dạng; đã chọn CLB.
//     Có lỗi → return { status: 'error', message, errors, values } (values để giữ lại giá trị đã nhập).
//  3. await wait(800) — giả lập gửi lên server.
//  4. Đọc danh sách cũ từ localStorage[STORAGE_KEY]; trùng email → lỗi "Email này đã đăng ký."
//  5. Lưu thêm thành viên mới, return { status: 'success', member: values }.
export async function registerMemberAction(
  _prev: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
    const values: MemberInput = {
      studentId: String(formData.get('studentId') ?? '').trim(),
      name: String(formData.get('name') ?? '').trim(),
      email: String(formData.get('email') ?? '').trim().toLowerCase(),
      clubId: String(formData.get('clubId') ?? '').trim(),
    }

    const errors: FieldErrors = {}

    if (!/^\d{10}$/.test(values.studentId)) {
      errors.studentId = 'Mã số sinh viên phải gồm đúng 10 chữ số.'
    }

    if (values.name.length < 2) {
      errors.name = 'Họ và tên phải có ít nhất 2 ký tự.'
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      errors.email = 'Email không đúng định dạng.'
    }

    if (!values.clubId) {
      errors.clubId = 'Vui lòng chọn câu lạc bộ muốn tham gia.'
    }

    if (Object.keys(errors).length > 0) {
      return {
        status: 'error',
        message: 'Vui lòng kiểm tra lại các thông tin bên dưới.',
        errors,
        values,
      }
    }

    await wait(800)

    const existing = readStoredMembers()
    if (existing.some((m) => m.email.toLowerCase() === values.email)) {
      return {
        status: 'error',
        message: 'Vui lòng kiểm tra lại các thông tin bên dưới.',
        errors: { email: 'Email này đã đăng ký.' },
        values,
      }
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify([...existing, values]))

    return {
      status: 'success',
      member: values,
    }
  }