export function isValidEmail(email: string): boolean {
  // 简单 RFC5322 兼容度足够的校验
  const re = /^(?:[a-zA-Z0-9_'^&+\-])+(?:\.(?:[a-zA-Z0-9_'^&+\-])+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
  return re.test(email.trim());
}

export function isValidPassword(password: string): boolean {
  return password.trim().length >= 6;
}

export function isValidSmsCode(code: string): boolean {
  return /^\d{6}$/.test(code.trim());
}


