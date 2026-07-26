import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '', avatar: user?.avatar || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');
  const [pwMsg, setPwMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const { data } = await api.put('/auth/me', form);
      updateUser(data.user);
      setMsg('Profile updated');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg('');
    try {
      await api.put('/auth/password', pwForm);
      setPwMsg('Password changed successfully');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwMsg(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-5 py-16">
      <h1 className="font-display text-3xl font-medium mb-8">My Profile</h1>

      <form onSubmit={handleUpdate} className="space-y-5 mb-14">
        <div>
          <label className="label">Name</label>
          <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className="label">Avatar URL</label>
          <input className="input-field" value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} />
        </div>
        <div>
          <label className="label">Bio</label>
          <textarea className="input-field min-h-[100px]" maxLength={300} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </div>
        {msg && <p className="text-sm text-forest-500">{msg}</p>}
        <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save changes'}</button>
      </form>

      <h2 className="font-display text-2xl font-medium mb-6">Change Password</h2>
      <form onSubmit={handlePasswordChange} className="space-y-5">
        <div>
          <label className="label">Current password</label>
          <input type="password" className="input-field" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
        </div>
        <div>
          <label className="label">New password</label>
          <input type="password" minLength={6} className="input-field" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
        </div>
        {pwMsg && <p className="text-sm text-forest-500">{pwMsg}</p>}
        <button type="submit" className="btn-secondary">Update password</button>
      </form>
    </div>
  );
};

export default Profile;
