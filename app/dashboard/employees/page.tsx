// app/dashboard/employees/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Edit, Trash2, X, Loader2 } from 'lucide-react';
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '@/app/actions/erp';
import type { EmployeeStatus } from '@prisma/client';

interface EmployeeRow {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  designation: string;
  status: EmployeeStatus;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    employeeCode: '',
    firstName: '',
    lastName: '',
    email: '',
    department: 'Engineering',
    designation: 'Software Engineer',
    status: 'ACTIVE' as EmployeeStatus,
  });

  const loadEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getEmployees();
      setEmployees(data);
    } catch {
      setError('Failed to load employees.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const handleAddClick = () => {
    setEditingId(null);
    setError('');
    setFormData({
      employeeCode: `EMP${Math.floor(100 + Math.random() * 900)}`,
      firstName: '',
      lastName: '',
      email: '',
      department: 'Engineering',
      designation: 'Engineer',
      status: 'ACTIVE',
    });
    setIsModalOpen(true);
  };

  const handleEditClick = (emp: EmployeeRow) => {
    setEditingId(emp.id);
    setError('');
    setFormData({
      employeeCode: emp.employeeCode,
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      department: emp.department,
      designation: emp.designation,
      status: emp.status,
    });
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (id: string) => {
    try {
      await deleteEmployee(id);
      setEmployees((prev) => prev.filter((e) => e.id !== id));
    } catch {
      setError('Failed to delete employee.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        const updated = await updateEmployee(editingId, {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          department: formData.department,
          designation: formData.designation,
          status: formData.status,
        });
        setEmployees((prev) => prev.map((emp) => (emp.id === editingId ? updated : emp)));
      } else {
        const created = await createEmployee({
          employeeCode: formData.employeeCode,
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          department: formData.department,
          designation: formData.designation,
          status: formData.status,
        });
        setEmployees((prev) => [created, ...prev]);
      }
      setIsModalOpen(false);
    } catch {
      setError('Failed to save employee. Code and email must be unique.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = employees.filter(
    (e) =>
      `${e.firstName} ${e.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      e.employeeCode.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Employees & HR</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Staff master records persisted in MySQL with audit tracking.
          </p>
        </div>
        <button
          onClick={handleAddClick}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium rounded-md transition-colors cursor-pointer"
        >
          <Plus size={14} /> Add employee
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
              placeholder="Search employees..."
              className="w-full bg-[#0c0d10] border border-[#232730] rounded-md pl-8 pr-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
            />
          </div>
          <span className="text-[11px] font-mono text-zinc-500 tabular-nums ml-auto">
            {filtered.length} staff
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#232730] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                <th className="px-5 py-2.5 font-medium">Code</th>
                <th className="px-5 py-2.5 font-medium">Name</th>
                <th className="px-5 py-2.5 font-medium">Department</th>
                <th className="px-5 py-2.5 font-medium">Designation</th>
                <th className="px-5 py-2.5 font-medium">Status</th>
                <th className="px-5 py-2.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232730] text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-zinc-500">
                    <Loader2 size={16} className="animate-spin inline mr-2" />
                    Loading employees...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-zinc-500">
                    No employees found.
                  </td>
                </tr>
              ) : (
                filtered.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#191c23]/50 transition-colors">
                    <td className="px-5 py-3 font-mono text-zinc-400">{emp.employeeCode}</td>
                    <td className="px-5 py-3">
                      <div className="font-medium text-zinc-100">
                        {emp.firstName} {emp.lastName}
                      </div>
                      <div className="text-[11px] text-zinc-500">{emp.email}</div>
                    </td>
                    <td className="px-5 py-3 text-zinc-300">{emp.department}</td>
                    <td className="px-5 py-3 text-zinc-400">{emp.designation}</td>
                    <td className="px-5 py-3">
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] bg-[#191c23] border border-[#2a2f3a] text-zinc-300">
                        {emp.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right space-x-2">
                      <button
                        onClick={() => handleEditClick(emp)}
                        className="p-1 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(emp.id)}
                        className="p-1 text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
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
              <h2 className="text-sm font-semibold text-zinc-100">
                {editingId ? 'Edit employee' : 'Add employee'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-500 hover:text-zinc-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {!editingId && (
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Employee code</label>
                  <input
                    type="text"
                    required
                    value={formData.employeeCode}
                    onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                    className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm font-mono text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  />
                </div>
              )}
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
                <label className="block text-xs text-zinc-400 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Department</label>
                  <input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1">Designation</label>
                  <input
                    type="text"
                    required
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full bg-[#0c0d10] border border-[#232730] rounded-md px-3 py-1.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#232730]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-md bg-[#191c23] border border-[#232730] text-xs text-zinc-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3 py-1.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
