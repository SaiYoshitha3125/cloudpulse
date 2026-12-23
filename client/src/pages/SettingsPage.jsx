import { useState } from 'react';
import toast from 'react-hot-toast';
import { Shield, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { getErrorMessage } from '../services/api';
import { Card, CardHeader, CardTitle, CardContent } from '../components/common/Card';
import { Input } from '../components/common/Input';
import Button from '../components/common/Button';
import { RoleBadge } from '../components/common/Badge';
import { formatDateTime } from '../utils/formatters';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }

    setSaving(true);
    try {
      const res = await authService.updateProfile({ name: name.trim() });
      updateUser(res.data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6 pt-1">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#141414]">Account Settings</h1>
        <p className="text-xs sm:text-sm text-[#6B6B6B]">
          Manage your profile details and inspect your workspace role.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#141414]" />
            Profile Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
            />
            <Input label="Email Address" value={user?.email || ''} disabled />

            <div className="flex justify-end pt-2">
              <Button type="submit" loading={saving}>
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#141414]" />
            Account &amp; Permissions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-[#E8E2D6]">
            <span className="text-[#6B6B6B]">Assigned Role</span>
            <RoleBadge role={user?.role} />
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-[#6B6B6B]">Member Since</span>
            <span className="text-[#141414] font-medium">{formatDateTime(user?.createdAt)}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
