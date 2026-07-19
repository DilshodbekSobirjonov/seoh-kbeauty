export function maskEmail(email: string) {
  const [local, domain] = email.split('@');
  if (!local || !domain) return 'Configured recovery address';
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'*'.repeat(Math.max(3, Math.min(8, local.length - visible.length)))}@${domain}`;
}
