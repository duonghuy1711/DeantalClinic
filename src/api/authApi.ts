import axiosClient from './axiosClient';

const authApi = {
  // Đăng nhập
  login: (credentials: { username: string; password: string }) =>
    axiosClient.post('/auth/login', credentials),

  // Đăng ký
  register: (data: {
    full_name: string;
    username: string;
    email: string;
    password: string;
    password_confirmation?: string;
  }) =>
    axiosClient.post('/auth/register', data),


  // Gửi email reset password (quên mật khẩu) — theo docs: GET /auth/reset-password?email=...
  sendResetPasswordEmail: (email: string) =>
    axiosClient.get('/auth/reset-password', { params: { email } }),

  // Gửi lại mã OTP xác thực đăng ký (docs /auth/resend-otp-to-register)
  resendOtpToRegister: (email: string) =>
    axiosClient.get('/auth/resend-otp-to-register', {
      params: { email },
    }),

  // Hoàn tất đăng ký bằng OTP (docs /auth/complete-register-account)
  completeRegisterWithOtp: (params: { email: string; otp: string }) =>
    axiosClient.get('/auth/complete-register-account', {
      params,
    }),

  // Quên mật khẩu - verify OTP (docs: GET /api/v1/auth/verify-otp-change-password?otp=...)
  verifyOtpChangePassword: (otp: string) =>
    axiosClient.get('/api/v1/auth/verify-otp-change-password', { params: { otp } }),

  // Quên mật khẩu - resend OTP (docs: GET /api/v1/auth/resend-otp-change-password)
  resendOtpChangePassword: () =>
    axiosClient.get('/api/v1/auth/resend-otp-change-password'),

  // Thay đổi mật khẩu (POST /api/v1/auth/change-password)
  changePassword: (data: { old_password: string; new_password: string }) =>
    axiosClient.post('/api/v1/auth/change-password', data),
};

export default authApi;
