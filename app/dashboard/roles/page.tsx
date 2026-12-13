// app/dashboard/roles/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Shield, Trash2, Check, X, Loader2 } from 'lucide-react';
import {
  getRolesWithPermissions,
  createRole,
  updateRolePermissions,
  deleteRole,
} from '@/app/actions/rbac';
import { RBAC_RESOURCES, RBAC_ACTIONS } from '@/lib/rbacConstants';

interface RoleRow {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  memberCount: number;
  permissionKeys: string[];
}

export default function RolesPage() {
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [draftKeys, setDraftKeys] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');

  const loadRoles = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await getRolesWithPermissions();
      setRoles(res.roles);
      if (res.roles.length > 0 && !selectedRoleId) {
        setSelectedRoleId(res.roles[0].id);
        setDraftKeys(res.roles[0].permissionKeys);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load roles.');
    } finally {
      setLoading(false);
    }
  }, [selectedRoleId]);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || null;

  const handleSelectRole = (role: RoleRow) => {
    setSelectedRoleId(role.id);
    setDraftKeys(role.permissionKeys);
    setStatusMsg('');
    setError('');
  };

  const togglePermission = (key: string) => {
    if (selectedRole?.name === 'Super Admin') return;
    setDraftKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSaveMatrix = async () => {
    if (!selectedRole) return;
    setSaving(true);
    setError('');
    setStatusMsg('');
    try {
      await updateRolePermissions(selectedRole.id, draftKeys);
      setRoles((prev) =>
        prev.map((r) =>
          r.id === selectedRole.id ? { ...r, permissionKeys: draftKeys } : r
        )
      );
      setStatusMsg('Permissions saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save permissions.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const created = await createRole({
        name: newRoleName,
        description: newRoleDesc,
        permissionKeys: ['product:read', 'customer:read'],
      });
      setNewRoleName('');
      setNewRoleDesc('');
      setIsModalOpen(false);
      const res = await getRolesWithPermissions();
      setRoles(res.roles);
      const found = res.roles.find((r) => r.id === created.id);
      if (found) {
        setSelectedRoleId(found.id);
        setDraftKeys(found.permissionKeys);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create role.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    setError('');
    try {
      await deleteRole(roleId);
      const remaining = roles.filter((r) => r.id !== roleId);
      setRoles(remaining);
      if (selectedRoleId === roleId && remaining.length > 0) {
        setSelectedRoleId(remaining[0].id);
        setDraftKeys(remaining[0].permissionKeys);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete role.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Roles & RBAC</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Define custom roles and enforce granular resource permissions across all Server Actions.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium rounded-md transition-colors cursor-pointer"
        >
          <Plus size={14} /> New role
        </button>
      </div>

      {error && (
        <div className="bg-red-950/40 border border-red-900/60 text-red-300 text-xs p-3 rounded-md">
          {error}
        </div>
      )}
      {statusMsg && (
        <div className="bg-emerald-950/30 border border-emerald-900/50 text-emerald-300 text-xs p-3 rounded-md">
          {statusMsg}
        </div>
      )}

      {loading ? (
        <div className="bg-[#121419] border border-[#232730] rounded-lg p-12 text-center text-xs text-zinc-500">
          <Loader2 size={16} className="animate-spin inline mr-2" />
          Loading roles & permission matrix...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Roles List */}
          <div className="bg-[#121419] border border-[#232730] rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-[#232730] text-xs font-medium text-zinc-300">
              Roles ({roles.length})
            </div>
            <div className="divide-y divide-[#232730]">
              {roles.map((role) => {
                const isSelected = role.id === selectedRoleId;
                return (
                  <div
                    key={role.id}
                    onClick={() => handleSelectRole(role)}
                    className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#191c23]' : 'hover:bg-[#191c23]/50'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-2">
                        <Shield size={13} className="text-zinc-400 shrink-0" />
                        <span className="text-xs font-medium text-zinc-100 truncate">
                          {role.name}
                        </span>
                        {role.isSystem && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0c0d10] border border-[#232730] text-zinc-400">
                            System
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-0.5 truncate">
                        {role.permissionKeys.length} capabilities · {role.memberCount} assigned
                      </div>
                    </div>
                    {!role.isSystem && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRole(role.id);
                        }}
                        aria-label={`Delete ${role.name}`}
                        className="p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Permission Matrix */}
          <div className="lg:col-span-2 bg-[#121419] border border-[#232730] rounded-lg overflow-hidden">
            {selectedRole ? (
              <>
                <div className="px-5 py-3.5 border-b border-[#232730] flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-medium text-zinc-100">{selectedRole.name}</h2>
                    <p className="text-[11px] text-zinc-500">
                      {selectedRole.description || 'Configure resource-level capabilities.'}
                    </p>
                  </div>
                  {selectedRole.name !== 'Super Admin' && (
                    <button
                      onClick={handleSaveMatrix}
                      disabled={saving}
                      className="px-3 py-1.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium disabled:opacity-50 cursor-pointer"
                    >
                      {saving ? 'Saving...' : 'Save permissions'}
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#232730] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                        <th className="px-5 py-2.5 font-medium">Resource</th>
                        {RBAC_ACTIONS.map((act) => (
                          <th key={act} className="px-4 py-2.5 font-medium text-center">
                            {act}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#232730] text-xs">
                      {RBAC_RESOURCES.map((res) => (
                        <tr key={res.id} className="hover:bg-[#191c23]/40">
                          <td className="px-5 py-2.5 font-medium text-zinc-200">{res.label}</td>
                          {RBAC_ACTIONS.map((act) => {
                            const key = `${res.id}:${act}`;
                            const checked =
                              selectedRole.name === 'Super Admin' || draftKeys.includes(key);
                            return (
                              <td key={act} className="px-4 py-2.5 text-center">
                                <button
                                  type="button"
                                  disabled={selectedRole.name === 'Super Admin'}
                                  onClick={() => togglePermission(key)}
                                  className={`w-5 h-5 rounded inline-flex items-center justify-center border transition-colors ${
                                    checked
                                      ? 'bg-zinc-100 border-zinc-100 text-zinc-950'
                                      : 'bg-[#0c0d10] border-[#313744] text-transparent hover:border-zinc-400'
                                  } ${
                                    selectedRole.name === 'Super Admin'
                                      ? 'opacity-60 cursor-not-allowed'
                                      : 'cursor-pointer'
                                  }`}
                                >
                                  <Check size={12} />
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="p-10 text-center text-xs text-zinc-500">
                Select a role to configure permissions.
              </div>
            )}
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#121419] border border-[#232730] rounded-lg w-full max-w-md p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">Create custom role</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateRole} className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Role name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Inventory Clerk"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Description</label>
                <input
                  type="text"
                  placeholder="Can view and update warehouse stock"
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                />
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
                  {saving ? 'Creating...' : 'Create role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
