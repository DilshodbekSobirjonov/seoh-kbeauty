import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import SettingsForm from './SettingsForm';
import OrderLimitsForm from './OrderLimitsForm';

export default async function AdminSettingsPage() {
  const admin = await requireAuth();
  const settings = await prisma.siteSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: { id: 'default', adminRecoveryEmail: 'sobirjonovdilshodbek1@gmail.com' },
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="border-b border-[#1E1E1E] pb-5">
        <h1 className="text-xl font-semibold text-[#F2EDE4] lg:text-2xl">Settings</h1>
        <p className="mt-1 text-xs font-mono text-[#5A5550]">Store access, recovery, and checkout configuration</p>
      </div>
      <SettingsForm loginEmail={admin.email} recoveryEmail={settings.adminRecoveryEmail} />
      <OrderLimitsForm minimumOrderAmount={settings.minimumOrderAmount} maximumOrderAmount={settings.maximumOrderAmount} />
    </div>
  );
}
