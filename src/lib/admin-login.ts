export function adminLoginRateLimitTargets(email: string, ip: string) {
  return {
    account: { scope: 'admin-login-account', identifier: email || 'invalid' },
    ip: { scope: 'admin-login-ip', identifier: ip },
  } as const;
}
