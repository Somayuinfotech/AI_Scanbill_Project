import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, FileText, AlertCircle, IndianRupee, KeyRound, Mail, User as UserIcon } from 'lucide-react';
import { Card } from '../../components/ui/Card.js';
import { Button } from '../../components/ui/Button.js';
import { Input } from '../../components/ui/Input.js';
import { PasswordInput } from '../../components/ui/PasswordInput.js';
import { Alert } from '../../components/ui/Alert.js';
import { Avatar } from '../../components/ui/Avatar.js';
import { Skeleton } from '../../components/ui/Skeleton.js';
import { PageHeader } from '../../components/common/PageHeader.js';
import { useToast } from '../../components/ui/Toast.js';
import { useAuth } from '../../context/AuthContext.js';
import { authService } from '../../services/auth.service.js';
import { fetchDashboardStats } from '../dashboard/api.js';
import { PasswordStrength } from '../auth/components/PasswordStrength.js';
import { applyServerErrors } from '../auth/applyServerErrors.js';
import {
  profileSchema,
  ProfileInput,
  changePasswordSchema,
  ChangePasswordInput,
} from '../auth/auth.schema.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatDate, formatDateTime } from '../../utils/formatDate.js';

export interface SettingsViewProps {
  onNavigate: (path: string) => void;
}

const SectionHeader: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({
  icon,
  title,
  description,
}) => (
  <div className="flex items-center gap-2 pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
    {icon}
    <div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400">{description}</p>
    </div>
  </div>
);

const ActivityStat: React.FC<{ icon: React.ReactNode; label: string; value: string | number }> = ({
  icon,
  label,
  value,
}) => (
  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
      {icon}
      <span>{label}</span>
    </div>
    <p className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white tabular-nums">{value}</p>
  </div>
);

export const SettingsView: React.FC<SettingsViewProps> = ({ onNavigate }) => {
  const { showToast } = useToast();
  const { user, updateProfile } = useAuth();
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchDashboardStats,
  });

  const profileForm = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '' },
  });

  // Keep the form in sync with the signed-in user (e.g. after a save).
  useEffect(() => {
    if (user) profileForm.reset({ name: user.name, email: user.email });
  }, [user, profileForm]);

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const newPassword = passwordForm.watch('newPassword');

  const onSaveProfile = async (values: ProfileInput) => {
    setProfileError(null);
    try {
      await updateProfile(values);
      showToast('Profile updated', 'Your account details have been saved', 'success');
    } catch (err) {
      setProfileError(applyServerErrors(err, profileForm.setError, ['name', 'email']));
    }
  };

  const onChangePassword = async ({ currentPassword, newPassword }: ChangePasswordInput) => {
    setPasswordError(null);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      passwordForm.reset();
      showToast('Password changed', 'Use your new password the next time you sign in', 'success');
    } catch (err) {
      setPasswordError(applyServerErrors(err, passwordForm.setError, ['currentPassword', 'newPassword']));
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Account Settings"
        description="Manage your profile, sign-in details and see a summary of your activity."
        breadcrumbs={[
          { label: 'Dashboard', onClick: () => onNavigate('/dashboard') },
          { label: 'Settings' },
        ]}
      />

      {/* Profile summary */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <Avatar name={user.name} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">{user.name}</h2>
              <span className="uppercase font-bold text-[10px] bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 px-2 py-0.5 rounded">
                {user.role}
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs">
            <dt className="text-slate-400">Member since</dt>
            <dd className="font-medium text-slate-700 dark:text-slate-300">{formatDate(user.createdAt)}</dd>
            <dt className="text-slate-400">Last sign-in</dt>
            <dd className="font-medium text-slate-700 dark:text-slate-300">
              {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : '—'}
            </dd>
          </dl>
        </div>
      </Card>

      {/* Activity */}
      <Card className="p-6">
        <SectionHeader
          icon={<FileText className="w-5 h-5 text-teal-600 dark:text-teal-400" />}
          title="Your Activity"
          description="Documents you have uploaded and extracted"
        />
        {statsLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <ActivityStat icon={<FileText className="w-3.5 h-3.5" />} label="Documents" value={stats?.totalFiles ?? 0} />
            <ActivityStat
              icon={<CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
              label="Processed"
              value={stats?.processedFiles ?? 0}
            />
            <ActivityStat
              icon={<AlertCircle className="w-3.5 h-3.5 text-rose-500" />}
              label="Failed"
              value={stats?.failedFiles ?? 0}
            />
            <ActivityStat
              icon={<IndianRupee className="w-3.5 h-3.5 text-purple-500" />}
              label="Extracted this month"
              value={formatCurrency(stats?.totalAmountThisMonth ?? 0)}
            />
          </div>
        )}
      </Card>

      {/* Edit profile */}
      <Card className="p-6">
        <SectionHeader
          icon={<UserIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />}
          title="Profile Information"
          description="Update your profile name"
        />
        <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4" noValidate>
          {profileError && <Alert variant="error">{profileError}</Alert>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full name"
              autoComplete="name"
              leftIcon={<UserIcon className="w-4 h-4" />}
              error={profileForm.formState.errors.name?.message}
              {...profileForm.register('name')}
            />
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              leftIcon={<Mail className="w-4 h-4" />}
              disabled
              error={profileForm.formState.errors.email?.message}
              {...profileForm.register('email')}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!profileForm.formState.isDirty || profileForm.formState.isSubmitting}
              onClick={() => profileForm.reset()}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!profileForm.formState.isDirty}
              isLoading={profileForm.formState.isSubmitting}
            >
              Save changes
            </Button>
          </div>
        </form>
      </Card>

      {/* Change password */}
      <Card className="p-6">
        <SectionHeader
          icon={<KeyRound className="w-5 h-5 text-amber-600 dark:text-amber-400" />}
          title="Change Password"
          description="Use at least 8 characters with upper and lowercase letters and a number"
        />
        <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4" noValidate>
          {passwordError && <Alert variant="error">{passwordError}</Alert>}
          <div className="sm:max-w-sm">
            <PasswordInput
              label="Current password"
              autoComplete="current-password"
              error={passwordForm.formState.errors.currentPassword?.message}
              {...passwordForm.register('currentPassword')}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <PasswordInput
                label="New password"
                autoComplete="new-password"
                error={passwordForm.formState.errors.newPassword?.message}
                {...passwordForm.register('newPassword')}
              />
              <PasswordStrength value={newPassword} />
            </div>
            <PasswordInput
              label="Confirm new password"
              autoComplete="new-password"
              error={passwordForm.formState.errors.confirmPassword?.message}
              {...passwordForm.register('confirmPassword')}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="sm" isLoading={passwordForm.formState.isSubmitting}>
              Update password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
