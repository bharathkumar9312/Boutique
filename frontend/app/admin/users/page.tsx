'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AppProviders';
import { apiFetch, ApiClientError } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';

interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
}

export default function AdminUsersPage() {
  const { accessToken } = useAuth();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'ADMIN' | 'STAFF' | 'SUPER_ADMIN'>('STAFF');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const res = await apiFetch<{ data: AdminUserRow[] }>('/users', {
      accessToken: accessToken ?? undefined,
    });
    setUsers(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch('/users', {
        method: 'POST',
        accessToken: accessToken ?? undefined,
        body: JSON.stringify({ fullName, email, password, role }),
      });
      setFullName('');
      setEmail('');
      setPassword('');
      load();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Unable to create admin user.');
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="border-b border-sand pb-4 font-serif text-3xl font-medium text-espresso">
        Admin Users
      </h1>
      {error && <div className="border border-red-300 bg-red-50 p-3 text-xs text-red-800">{error}</div>}
      <form onSubmit={handleCreate} className="grid gap-4 border border-sand bg-white p-6 sm:grid-cols-4">
        <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-charcoal">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as any)}
            className="w-full border border-sand bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="STAFF">STAFF</option>
            <option value="ADMIN">ADMIN</option>
            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
          </select>
        </div>
        <div className="sm:col-span-4">
          <Button type="submit">Add Admin User</Button>
        </div>
      </form>

      <div className="border border-sand bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sand bg-alabaster text-[11px] uppercase tracking-wider">
            <tr>
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Email</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-3.5 font-medium">{u.fullName}</td>
                <td className="p-3.5 text-stone">{u.email}</td>
                <td className="p-3.5 font-mono text-xs">{u.role}</td>
                <td className="p-3.5">
                  <Badge variant={u.isActive ? 'success' : 'danger'}>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
