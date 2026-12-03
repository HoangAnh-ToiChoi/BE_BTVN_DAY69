export type ErrorDef = { status: number; code: string; message: string };

// Bảng mã lỗi tập trung: FE dựa vào `code`, người dùng đọc `message`.
export const ERRORS = {
  VALIDATION_ERROR: { status: 400, code: 'VALIDATION_ERROR', message: 'Dữ liệu không hợp lệ' },
  UNAUTHORIZED: { status: 401, code: 'UNAUTHORIZED', message: 'Bạn cần đăng nhập' },
  TOKEN_INVALID: { status: 401, code: 'TOKEN_INVALID', message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn' },
  FORBIDDEN: { status: 403, code: 'FORBIDDEN', message: 'Bạn không có quyền thực hiện thao tác này' },
  NOT_FOUND: { status: 404, code: 'NOT_FOUND', message: 'Không tìm thấy' },
  ROUTE_NOT_FOUND: { status: 404, code: 'ROUTE_NOT_FOUND', message: 'Đường dẫn API không tồn tại' },
  CONFLICT: { status: 409, code: 'CONFLICT', message: 'Dữ liệu đã tồn tại' },
  INTERNAL: { status: 500, code: 'INTERNAL', message: 'Lỗi hệ thống, vui lòng thử lại sau' },

  EMAIL_TAKEN: { status: 409, code: 'EMAIL_TAKEN', message: 'Email này đã được đăng ký' },
  INVALID_CREDENTIALS: { status: 401, code: 'INVALID_CREDENTIALS', message: 'Email hoặc mật khẩu không đúng' },
  EMAIL_NOT_VERIFIED: { status: 403, code: 'EMAIL_NOT_VERIFIED', message: 'Bạn chưa xác thực email' },
  ACCOUNT_LOCKED: { status: 403, code: 'ACCOUNT_LOCKED', message: 'Tài khoản đã bị khóa' },
  TOKEN_EXPIRED_OR_USED: { status: 400, code: 'TOKEN_EXPIRED_OR_USED', message: 'Liên kết không hợp lệ, đã dùng hoặc đã hết hạn' },
  ALREADY_VERIFIED: { status: 400, code: 'ALREADY_VERIFIED', message: 'Email đã được xác thực' },

  PROJECT_NOT_FOUND: { status: 404, code: 'PROJECT_NOT_FOUND', message: 'Không tìm thấy project' },
  TASK_NOT_FOUND: { status: 404, code: 'TASK_NOT_FOUND', message: 'Không tìm thấy task' },
  TASK_DEPTH_EXCEEDED: { status: 400, code: 'TASK_DEPTH_EXCEEDED', message: 'Sub-task chỉ được tối đa 3 tầng' },

  USER_NOT_FOUND: { status: 404, code: 'USER_NOT_FOUND', message: 'Không tìm thấy người dùng' },
  CANNOT_LOCK_SELF: { status: 400, code: 'CANNOT_LOCK_SELF', message: 'Không thể tự khóa tài khoản của mình' },
} satisfies Record<string, ErrorDef>;

export class AppError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(def: ErrorDef, details?: unknown) {
    super(def.message);
    this.status = def.status;
    this.code = def.code;
    this.details = details;
  }
}
