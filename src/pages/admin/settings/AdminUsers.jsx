import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { apiService } from '../../../services/api';
import { useConfirm } from '../../../components/admin/feedback/ConfirmProvider';
import { useToast } from '../../../components/admin/feedback/ToastProvider';
import { getUserFriendlyErrorMessage } from '../../../utils/getUserFriendlyErrorMessage';
import { AdminPrimaryButton } from '../../../components/admin/AdminPrimaryButton';
import { AdminSecondaryButton } from '../../../components/admin/AdminSecondaryButton';
import {
  Search,
  UserPlus,
  Shield,
  Mail,
  X,
  Edit2,
  Trash2,
  Users,
  ChevronDown,
  Check,
  Info,
  AlertCircle
} from 'lucide-react';

// Mirrors Server/src/config/roles.ts + adminUserController — update both together.
const ROLE_INFO = [
  {
    role: 'Super Admin',
    tagline: 'Full access',
    iconClass: 'text-amber-500',
    points: [
      'Everything an Admin can do',
      'Checkout mode and bank / PayID payment details',
      'Delete / Archive products, batches, collections, FAQ sections, discounts and shipping packages',
      'Add, edit and remove any admin user, including Super Admins',
      'Change roles, and other users’ emails and passwords',
    ],
  },
  {
    role: 'Admin',
    tagline: 'Runs the store day to day',
    iconClass: 'text-brand-cyan',
    points: [
      'Orders: view, ship, mark paid, cancel, refund and create orders',
      'Products, inventory, batches, collections and discounts',
      'Customers (incl. export), content, SEO, growth and analytics',
      'Store settings and shipping packages',
      'Add other Admins; change their own email and password',
      'Cannot change payment settings, delete / archive products and other records, edit Super Admins or remove users',
    ],
  },
];

const RoleInfo = () => {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!pinned) return;
    const close = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) {
        setPinned(false);
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [pinned]);

  return (
    <div
      ref={ref}
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => !pinned && setOpen(false)}
    >
      <button
        type="button"
        onClick={() => { setPinned(!pinned); setOpen(!pinned); }}
        className="p-1 text-slate-400 hover:text-brand-cyan rounded-lg transition-colors"
        aria-label="What can Admins and Super Admins do?"
        aria-expanded={open}
      >
        <Info size={18} />
      </button>

      {open && (
        <div
          role="tooltip"
          className="fixed inset-x-4 top-24 max-h-[70vh] overflow-y-auto sm:absolute sm:inset-x-auto sm:left-0 sm:top-full sm:max-h-none sm:overflow-visible sm:w-[560px] mt-2 z-50 bg-white border border-slate-100 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] p-5"
        >
          <p className="text-[13px] font-bold text-slate-800 mb-3">What each role can do</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {ROLE_INFO.map((r) => (
              <div key={r.role}>
                <div className="flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-slate-700">
                  <Shield size={12} className={r.iconClass} />
                  {r.role}
                </div>
                <p className="text-[12px] text-slate-400 mt-0.5 mb-2">{r.tagline}</p>
                <ul className="space-y-1.5">
                  {r.points.map((p) => (
                    <li key={p} className="flex gap-2 text-[13px] leading-snug text-slate-600">
                      <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-slate-300" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Same limits as the server (Server/src/controllers/auth.controller.ts): checked here first so
// the problem is shown under the field instead of only in a message after saving.
const MIN_PASSWORD_LENGTH = 10;
const MAX_PASSWORD_LENGTH = 128;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const validateAdminForm = (data, isEdit) => {
  const errors = {};
  if (!data.name.trim()) errors.name = 'Please enter a full name.';
  const email = data.email.trim();
  if (!email) errors.email = 'Please enter an email address.';
  else if (!EMAIL_RE.test(email)) errors.email = 'Please enter a valid email address, e.g. name@example.com.';
  if (!data.password) {
    if (!isEdit) errors.password = 'Please enter a password.';
  } else if (data.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters long (currently ${data.password.length}).`;
  } else if (data.password.length > MAX_PASSWORD_LENGTH) {
    errors.password = `Password must be at most ${MAX_PASSWORD_LENGTH} characters long.`;
  }
  if (!data.role) errors.role = 'Please choose a role.';
  return errors;
};

// Puts a message from the server under the field it is about; anything else is shown at the
// bottom of the form.
const fieldForServerMessage = (message = '') => {
  const m = message.toLowerCase();
  if (m.includes('password')) return 'password';
  if (m.includes('email')) return 'email';
  if (m.includes('role') || m.includes('super_admin')) return 'role';
  if (m.includes('name')) return 'name';
  return 'form';
};

const FieldError = ({ id, children }) => (
  children ? (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-[12.5px] leading-snug text-red-600">
      <AlertCircle size={14} className="mt-[1px] shrink-0" />
      <span>{children}</span>
    </p>
  ) : null
);

const inputClass = (hasError) =>
  `w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all ${hasError
    ? 'border-red-300 focus:ring-red-100 focus:border-red-400'
    : 'border-slate-200 focus:ring-brand-cyan/20 focus:border-brand-cyan'}`;

const AdminUsers = () => {
  const adminUser = JSON.parse(localStorage.getItem('adminUser') || '{}');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [maxAllowed, setMaxAllowed] = useState(3);
  const [searchTerm, setSearchTerm] = useState('');
  const confirm = useConfirm();
  const toast = useToast();

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'admin'
  });
  const [errors, setErrors] = useState({});

  // Typing in a field clears its message (and the general one) so old errors don't linger.
  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] || prev.form ? { ...prev, [field]: undefined, form: undefined } : prev));
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await apiService.getAdminUsers();
      const data = await res.json();
      if (res.ok && data.success) {
        setUsers(data.data.users);
        setMaxAllowed(data.data.maxAllowed || 3);
      } else {
        toast.error(data.message || 'Failed to fetch admin users');
      }
    } catch (error) {
      console.error(error);
      toast.error(getUserFriendlyErrorMessage(error, 'fetchAdminUsers'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
  }, []);

  const handleOpenModal = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.name,
        email: user.email,
        password: '', // Blank for edit
        role: user.role
      });
    } else {
      setEditingUser(null);
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'admin'
      });
    }
    setErrors({});
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setErrors({});
    setIsRoleDropdownOpen(false);
    setEditingUser(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validateAdminForm(formData, Boolean(editingUser));
    setErrors(found);
    if (Object.keys(found).length) {
      setIsRoleDropdownOpen(false);
      return;
    }

    setSubmitting(true);
    try {
      let res;
      const payload = { ...formData, name: formData.name.trim(), email: formData.email.trim() };
      if (editingUser) {
        if (!payload.password) delete payload.password;
        res = await apiService.updateAdminUser(editingUser._id, payload);
      } else {
        res = await apiService.createAdminUser(payload);
      }

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        toast.success(editingUser ? 'Admin updated successfully' : 'Admin created successfully');
        handleCloseModal();
        fetchUsers();
      } else {
        const message = data.message || 'Could not save this admin user. Please try again.';
        setErrors({ [fieldForServerMessage(message)]: message });
      }
    } catch (error) {
      console.error(error);
      setErrors({ form: getUserFriendlyErrorMessage(error, 'saveAdminUser') });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (id === adminUser?._id) {
      return toast.error("You cannot delete your own account.");
    }
    const isConfirmed = await confirm({
      title: 'Remove Admin',
      message: 'Are you sure you want to remove this admin? This action cannot be undone.',
      confirmText: 'Remove',
      type: 'danger'
    });
    if (!isConfirmed) return;

    try {
      const res = await apiService.deleteAdminUser(id);
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Admin removed successfully");
        fetchUsers();
      } else {
        toast.error(data.message || "Failed to remove admin");
      }
    } catch (error) {
      console.error(error);
      toast.error(getUserFriendlyErrorMessage(error, 'deleteAdminUser'));
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const canAddMore = users.length < maxAllowed;

  return (
    <div className="space-y-6 mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="text-2xl font-bold text-brand-navy tracking-tight">Admin Users</h1>
            <RoleInfo />
          </div>
          <p className="text-[14px] text-slate-500 mt-1">
            Manage dashboard access and user permissions.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200">
            <Users size={16} className="text-brand-cyan" />
            {users.length} / {maxAllowed} Users
          </div>
          <AdminPrimaryButton
            onClick={() => handleOpenModal()}
            disabled={!canAddMore}
            title={!canAddMore ? `Maximum of ${maxAllowed} admins reached` : 'Add new admin'}
          >
            <UserPlus size={16} />
            Add Admin
          </AdminPrimaryButton>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-[20px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">

        {/* Search Bar */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-cyan/20 focus:border-brand-cyan transition-all"
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50/50">
              <tr>
                <th className="px-6 py-4 font-semibold">User Details</th>
                <th className="px-6 py-4 font-semibold">Role</th>
                <th className="px-6 py-4 font-semibold">Added On</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-cyan"></div>
                      Loading users...
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-slate-500 font-medium">
                    No admin users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-navy to-[#1e293b] flex items-center justify-center text-white font-bold shadow-sm">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-slate-800 text-[14px]">
                            {user.name}
                            {adminUser?._id === user._id && (
                              <span className="ml-2 text-[10px] bg-brand-cyan/10 text-brand-cyan px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">You</span>
                            )}
                          </div>
                          <div className="text-slate-500 text-[13px] flex items-center gap-1.5 mt-0.5">
                            <Mail size={12} className="text-slate-400" />
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12px] font-semibold bg-slate-100 text-slate-700 uppercase tracking-wider border border-slate-200">
                        <Shield size={12} className={user.role === 'super_admin' ? 'text-amber-500' : 'text-brand-cyan'} />
                        {user.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[13px] text-slate-500 font-medium">
                      {new Date(user.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleOpenModal(user)}
                          className="p-2 text-slate-400 hover:text-brand-cyan hover:bg-brand-cyan/10 rounded-lg transition-colors"
                          title="Edit User"
                        >
                          <Edit2 size={16} />
                        </button>
                        {adminUser?.role === 'super_admin' && (
                          <button
                            onClick={() => handleDelete(user._id)}
                            disabled={adminUser?._id === user._id}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title={adminUser?._id === user._id ? "You cannot delete yourself" : "Remove User"}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && createPortal(
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-800">
                {editingUser ? 'Edit Admin User' : 'Add New Admin'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-600 bg-white hover:bg-slate-100 p-1.5 rounded-lg border border-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* noValidate: our own checks show each problem under its field (the browser's
                bubbles only show one at a time and used the old 6-character password rule). */}
            <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5">
              <div>
                <label htmlFor="admin-name" className="block text-[13px] font-semibold text-slate-700 mb-1.5">Full Name</label>
                <input
                  id="admin-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'admin-name-error' : undefined}
                  className={inputClass(errors.name)}
                  placeholder="John Doe"
                />
                <FieldError id="admin-name-error">{errors.name}</FieldError>
              </div>

              <div>
                <label htmlFor="admin-email" className="block text-[13px] font-semibold text-slate-700 mb-1.5">Email Address</label>
                <input
                  id="admin-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'admin-email-error' : undefined}
                  className={inputClass(errors.email)}
                  placeholder="john@solatide.com"
                />
                <FieldError id="admin-email-error">{errors.email}</FieldError>
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-[13px] font-semibold text-slate-700 mb-1.5">
                  Password
                  {editingUser && <span className="text-slate-400 font-normal ml-2">(Leave blank to keep current)</span>}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'admin-password-error' : 'admin-password-hint'}
                  className={inputClass(errors.password)}
                  placeholder="••••••••"
                />
                {errors.password
                  ? <FieldError id="admin-password-error">{errors.password}</FieldError>
                  : <p id="admin-password-hint" className="mt-1.5 text-[12px] text-slate-400">At least {MIN_PASSWORD_LENGTH} characters.</p>}
              </div>

              <div className="relative">
                <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Role Permission</label>
                <div
                  className="relative cursor-pointer"
                  onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                >
                  <div className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-sm flex items-center justify-between transition-all ${isRoleDropdownOpen ? 'border-brand-cyan ring-2 ring-brand-cyan/20' : errors.role ? 'border-red-300' : 'border-slate-200'}`}>
                    <span className="font-medium text-slate-700">
                      {formData.role === 'super_admin' ? 'Super Admin (Full Access)' : 'Admin'}
                    </span>
                    <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 ${isRoleDropdownOpen ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                {isRoleDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] overflow-hidden z-50 py-1">
                    <button
                      type="button"
                      className="w-full px-4 py-2.5 flex items-center justify-between text-sm text-left hover:bg-slate-50 transition-colors"
                      onClick={() => {
                        updateField('role', 'super_admin');
                        setIsRoleDropdownOpen(false);
                      }}
                    >
                      <span className="font-medium text-slate-700">Super Admin (Full Access)</span>
                      {formData.role === 'super_admin' && <Check size={16} className="text-brand-cyan" />}
                    </button>
                    <button
                      type="button"
                      className="w-full px-4 py-2.5 flex items-center justify-between text-sm text-left hover:bg-slate-50 transition-colors"
                      onClick={() => {
                        updateField('role', 'admin');
                        setIsRoleDropdownOpen(false);
                      }}
                    >
                      <span className="font-medium text-slate-700">Admin</span>
                      {formData.role === 'admin' && <Check size={16} className="text-brand-cyan" />}
                    </button>
                  </div>
                )}
                <FieldError id="admin-role-error">{errors.role}</FieldError>
              </div>

              {errors.form && (
                <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
                  <AlertCircle size={16} className="mt-[1px] shrink-0" />
                  <span>{errors.form}</span>
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <AdminSecondaryButton
                  onClick={handleCloseModal}
                >
                  Cancel
                </AdminSecondaryButton>
                <AdminPrimaryButton
                  type="submit"
                  disabled={submitting}
                >
                  {submitting && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>}
                  {editingUser ? 'Save Changes' : 'Create Admin'}
                </AdminPrimaryButton>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default AdminUsers;
