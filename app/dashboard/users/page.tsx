// app/dashboard/users/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, X, Loader2 } from 'lucide-react';
import {
  getOrganizationMembers,
  inviteOrganizationMember,
  assignMemberRole,
  toggleMemberStatus,
} from '@/app/actions/rbac';
import type { MembershipRole } from '@prisma/client';

interface MemberRow {
  membershipId: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  isActive: boolean;
  roleInOrg: MembershipRole;
  roleId: string | null;
  roleName: string | null;
}

interface RoleOption {
  id: string;
  name: string;
}

const MEMBERSHIP_ROLES: MembershipRole[] = ['OWNER', 'ADMIN', 'MANAGER', 'MEMBER', 'VIEWER'];

export default function UsersPage() {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [currentUserId, setCurrentUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    roleInOrg: 'MEMBER' as MembershipRole,
    roleId: '',
  });

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getOrganizationMembers();
      setMembers(res.members);
      setRoles(res.roles);
      setCurrentUserId(res.currentUserId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load team members.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await inviteOrganizationMember({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        roleInOrg: formData.roleInOrg,
        roleId: formData.roleId || null,
      });
      setIsModalOpen(false);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        roleInOrg: 'MEMBER',
        roleId: '',
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create member.');
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (
    member: MemberRow,
    nextOrgRole: MembershipRole,
    nextRoleId: string | null
  ) => {
    setError('');
    try {
      await assignMemberRole({
        membershipId: member.membershipId,
        roleInOrg: nextOrgRole,
        roleId: nextRoleId,
      });
      setMembers((prev) =>
        prev.map((m) =>
          m.membershipId === member.membershipId
            ? {
                ...m,
                roleInOrg: nextOrgRole,
                roleId: nextRoleId,
                roleName: roles.find((r) => r.id === nextRoleId)?.name ?? null,
              }
            : m
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update role.');
    }
  };

  const handleToggleActive = async (userId: string) => {
    setError('');
    try {
      const res = await toggleMemberStatus(userId);
      setMembers((prev) =>
        prev.map((m) => (m.userId === userId ? { ...m, isActive: res.isActive } : m))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const filtered = members.filter(
    (m) =>
      `${m.firstName} ${m.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">System Users</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Add team members and assign organization & custom RBAC roles.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium rounded-md transition-colors cursor-pointer"
        >
          <Plus size={14} /> Add user
        </button>
      </div>

      {error && (
        <div className="bg-red-950/40 border border-red-900/60 text-red-300 text-xs p-3 rounded-md">
          {error}
        </div>
      )}

      <div className="bg-[#121419] border border-[#232730] rounded-lg overflow-hidden">
        <div className="p-3.5 border-b border-[#232730] flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="w-full bg-[#0c0d10] border border-[#232730] rounded-md pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
            />
          </div>
          <span className="text-[11px] font-mono text-zinc-500 tabular-nums ml-auto">
            {filtered.length} members
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#232730] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                <th className="px-5 py-2.5 font-medium">User</th>
                <th className="px-5 py-2.5 font-medium">Org Tier</th>
                <th className="px-5 py-2.5 font-medium">Custom RBAC Role</th>
                <th className="px-5 py-2.5 font-medium">Status</th>
                <th className="px-5 py-2.5 font-medium text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232730] text-xs">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-zinc-500">
                    <Loader2 size={16} className="animate-spin inline mr-2" />
                    Loading users...
                  </td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr key={m.membershipId} className="hover:bg-[#191c23]/50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="font-medium text-zinc-100">
                        {m.firstName} {m.lastName}
                        {m.userId === currentUserId && (
                          <span className="ml-2 text-[10px] font-mono text-zinc-500">(you)</span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-500">{m.email}</div>
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={m.roleInOrg}
                        onChange={(e) =>
                          handleRoleChange(m, e.target.value as MembershipRole, m.roleId)
                        }
                        className="bg-[#0c0d10] border border-[#232730] rounded px-2 py-1 text-xs text-zinc-200 focus:border-zinc-400 focus:outline-none"
                      >
                        {MEMBERSHIP_ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={m.roleId || ''}
                        onChange={(e) =>
                          handleRoleChange(m, m.roleInOrg, e.target.value || null)
                        }
                        className="bg-[#0c0d10] border border-[#232730] rounded px-2 py-1 text-xs text-zinc-200 focus:border-zinc-400 focus:outline-none"
                      >
                        <option value="">Default ({m.roleInOrg})</option>
                        {roles.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] border ${
                          m.isActive
                            ? 'text-emerald-400 border-emerald-900/50 bg-emerald-950/30'
                            : 'text-red-400 border-red-900/50 bg-red-950/30'
                        }`}
                      >
                        {m.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      {m.userId !== currentUserId && (
                        <button
                          onClick={() => handleToggleActive(m.userId)}
                          className="px-2.5 py-1 rounded bg-[#191c23] border border-[#232730] text-[11px] text-zinc-300 hover:text-white cursor-pointer"
                        >
                          {m.isActive ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#121419] border border-[#232730] rounded-lg w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">Add team member</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleInvite} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">First name</label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Last name</label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Work email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Temporary password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Org tier</label>
                  <select
                    value={formData.roleInOrg}
                    onChange={(e) =>
                      setFormData({ ...formData, roleInOrg: e.target.value as MembershipRole })
                    }
                    className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-2.5 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  >
                    {MEMBERSHIP_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Custom RBAC role</label>
                  <select
                    value={formData.roleId}
                    onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
                    className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-2.5 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  >
                    <option value="">Use tier default</option>
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#232730]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-md bg-[#191c23] border border-[#232730] text-xs text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3 py-1.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium cursor-pointer"
                >
                  {saving ? 'Adding...' : 'Add member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
