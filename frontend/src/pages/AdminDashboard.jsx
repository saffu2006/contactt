import { useEffect, useState, useCallback } from 'react';
import { adminService } from '../services/contactService';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import ConfirmModal from '../components/ConfirmModal';
import { PageLoader } from '../components/Spinner';
import {
  Users, Contact, Heart, Shield, Trash2, Search, X,
  ChevronLeft, ChevronRight, Crown, UserCheck, TrendingUp, Clock
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/helpers';

const StatCard = ({ icon: Icon, label, value, color, bg }) => (
  <div className="card-hover p-6 flex items-center gap-4">
    <div className={`w-14 h-14 rounded-2xl ${bg} flex items-center justify-center flex-shrink-0`}>
      <Icon className={`w-7 h-7 ${color}`} />
    </div>
    <div>
      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{label}</p>
      <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-0.5">{value}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Users tab state
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [userPagination, setUserPagination] = useState({ total: 0, pages: 1 });
  const [usersLoading, setUsersLoading] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState(null);
  const [deleteUserLoading, setDeleteUserLoading] = useState(false);

  // Contacts tab state
  const [contacts, setContacts] = useState([]);
  const [contactSearch, setContactSearch] = useState('');
  const [contactPage, setContactPage] = useState(1);
  const [contactPagination, setContactPagination] = useState({ total: 0, pages: 1 });
  const [contactsLoading, setContactsLoading] = useState(false);
  const [deleteContactId, setDeleteContactId] = useState(null);
  const [deleteContactLoading, setDeleteContactLoading] = useState(false);

  useEffect(() => {
    adminService.getStats()
      .then((res) => setStats(res.data.data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setStatsLoading(false));
  }, []);

  const fetchUsers = useCallback(async (page = 1) => {
    setUsersLoading(true);
    try {
      const res = await adminService.getUsers({ page, limit: 10, search: userSearch });
      setUsers(res.data.data.users);
      setUserPagination(res.data.data.pagination);
    } catch { toast.error('Failed to load users'); }
    finally { setUsersLoading(false); }
  }, [userSearch]);

  const fetchContacts = useCallback(async (page = 1) => {
    setContactsLoading(true);
    try {
      const res = await adminService.getContacts({ page, limit: 10, search: contactSearch });
      setContacts(res.data.data.contacts);
      setContactPagination(res.data.data.pagination);
    } catch { toast.error('Failed to load contacts'); }
    finally { setContactsLoading(false); }
  }, [contactSearch]);

  useEffect(() => {
    if (tab === 'users') {
      setUserPage(1);
      const t = setTimeout(() => fetchUsers(1), 300);
      return () => clearTimeout(t);
    }
  }, [tab, fetchUsers]);

  useEffect(() => {
    if (tab === 'contacts') {
      setContactPage(1);
      const t = setTimeout(() => fetchContacts(1), 300);
      return () => clearTimeout(t);
    }
  }, [tab, fetchContacts]);

  const handleDeleteUser = async () => {
    setDeleteUserLoading(true);
    try {
      await adminService.deleteUser(deleteUserId);
      toast.success('User deleted');
      setDeleteUserId(null);
      fetchUsers(userPage);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to delete user'); }
    finally { setDeleteUserLoading(false); }
  };

  const handleDeleteContact = async () => {
    setDeleteContactLoading(true);
    try {
      await adminService.deleteContact(deleteContactId);
      toast.success('Contact deleted');
      setDeleteContactId(null);
      fetchContacts(contactPage);
    } catch { toast.error('Failed to delete contact'); }
    finally { setDeleteContactLoading(false); }
  };

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
    try {
      await adminService.updateRole(userId, newRole);
      toast.success(`Role updated to ${newRole}`);
      fetchUsers(userPage);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update role'); }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'contacts', label: 'All Contacts', icon: Contact },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Admin Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-600 via-pink-600 to-purple-700 p-8 text-white shadow-2xl shadow-rose-500/20">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_50%,white_1px,transparent_1px)] bg-[length:24px_24px]" />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Crown className="w-5 h-5 text-yellow-300" />
              <span className="text-rose-200 font-medium text-sm uppercase tracking-wider">Admin Panel</span>
            </div>
            <h1 className="text-4xl font-bold">Welcome, {user?.username} 👑</h1>
            <p className="text-rose-200 mt-2">You have full system access. Manage users, contacts, and settings.</p>
          </div>
          <div className="hidden md:flex items-center justify-center w-24 h-24 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
            <Shield className="w-12 h-12 text-white/80" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl w-fit">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
              tab === id
                ? 'bg-white dark:bg-gray-900 text-violet-700 dark:text-violet-400 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {statsLoading ? <PageLoader /> : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <StatCard icon={Users} label="Total Users" value={stats?.totalUsers || 0} color="text-violet-600 dark:text-violet-400" bg="bg-violet-100 dark:bg-violet-900/30" />
                <StatCard icon={Contact} label="Total Contacts" value={stats?.totalContacts || 0} color="text-indigo-600 dark:text-indigo-400" bg="bg-indigo-100 dark:bg-indigo-900/30" />
                <StatCard icon={Heart} label="Total Favorites" value={stats?.totalFavorites || 0} color="text-rose-600 dark:text-rose-400" bg="bg-rose-100 dark:bg-rose-900/30" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Users */}
                <div className="card p-6">
                  <h3 className="font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2 mb-4">
                    <Clock className="w-5 h-5 text-violet-600" /> Recent Users
                  </h3>
                  <div className="space-y-3">
                    {stats?.recentUsers?.map((u) => (
                      <div key={u.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <Avatar src={u.profileImage} name={u.username} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">{u.username}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{u.email}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.role === 'ADMIN' ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400' : 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400'}`}>
                          {u.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Contacts */}
                <div className="card p-6">
                  <h3 className="font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2 mb-4">
                    <Clock className="w-5 h-5 text-indigo-600" /> Recent Contacts
                  </h3>
                  <div className="space-y-3">
                    {stats?.recentContacts?.map((c) => (
                      <div key={c.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <Avatar src={c.image} name={c.fullName} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">{c.fullName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">by {c.user?.username}</p>
                        </div>
                        <span className="text-xs text-gray-400">{formatDate(c.createdAt)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={userSearch} onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search users..." className="input-field pl-10 pr-10" />
            {userSearch && <button onClick={() => setUserSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>}
          </div>

          <div className="card overflow-hidden">
            {usersLoading ? <PageLoader /> : users.length === 0 ? (
              <div className="text-center py-12"><Users className="w-12 h-12 text-gray-300 mx-auto mb-2" /><p className="text-gray-500">No users found</p></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                      {['User', 'Email', 'Role', 'Contacts', 'Joined', 'Actions'].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar src={u.profileImage} name={u.username} size="sm" />
                            <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">{u.username}</span>
                            {u.id === user.id && <span className="text-xs text-violet-500">(you)</span>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${u.role === 'ADMIN' ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400' : 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{u._count?.contacts || 0}</td>
                        <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{formatDate(u.createdAt)}</td>
                        <td className="px-4 py-3">
                          {u.id !== user.id && (
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => handleRoleToggle(u.id, u.role)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors" title="Toggle role">
                                <UserCheck className="w-4 h-4" />
                              </button>
                              <button onClick={() => setDeleteUserId(u.id)}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {userPagination.pages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
                <p className="text-sm text-gray-500 dark:text-gray-400">{userPagination.total} total users</p>
                <div className="flex items-center gap-1">
                  <button onClick={() => { setUserPage(p => p - 1); fetchUsers(userPage - 1); }} disabled={userPage === 1}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                  {Array.from({ length: Math.min(userPagination.pages, 5) }, (_, i) => i + 1).map((p) => (
                    <button key={p} onClick={() => { setUserPage(p); fetchUsers(p); }}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${p === userPage ? 'bg-violet-600 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>{p}</button>
                  ))}
                  <button onClick={() => { setUserPage(p => p + 1); fetchUsers(userPage + 1); }} disabled={userPage === userPagination.pages}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Contacts Tab */}
      {tab === 'contacts' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={contactSearch} onChange={(e) => setContactSearch(e.target.value)}
              placeholder="Search contacts..." className="input-field pl-10 pr-10" />
            {contactSearch && <button onClick={() => setContactSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>}
          </div>

          <div className="card overflow-hidden">
            {contactsLoading ? <PageLoader /> : contacts.length === 0 ? (
              <div className="text-center py-12"><Contact className="w-12 h-12 text-gray-300 mx-auto mb-2" /><p className="text-gray-500">No contacts found</p></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                      {['Contact', 'Email', 'Phone', 'Owner', 'Added', 'Actions'].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                    {contacts.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar src={c.image} name={c.fullName} size="sm" />
                            <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">{c.fullName}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{c.email || '—'}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{c.phone || '—'}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{c.user?.username}</td>
                        <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{formatDate(c.createdAt)}</td>
                        <td className="px-4 py-3">
                          <button onClick={() => setDeleteContactId(c.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors opacity-0 group-hover:opacity-100">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {contactPagination.pages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
                <p className="text-sm text-gray-500 dark:text-gray-400">{contactPagination.total} total contacts</p>
                <div className="flex items-center gap-1">
                  <button onClick={() => { setContactPage(p => p - 1); fetchContacts(contactPage - 1); }} disabled={contactPage === 1}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                  {Array.from({ length: Math.min(contactPagination.pages, 5) }, (_, i) => i + 1).map((p) => (
                    <button key={p} onClick={() => { setContactPage(p); fetchContacts(p); }}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${p === contactPage ? 'bg-violet-600 text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>{p}</button>
                  ))}
                  <button onClick={() => { setContactPage(p => p + 1); fetchContacts(contactPage + 1); }} disabled={contactPage === contactPagination.pages}
                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmModal isOpen={!!deleteUserId} title="Delete User" message="This will permanently delete the user and all their contacts."
        onConfirm={handleDeleteUser} onCancel={() => setDeleteUserId(null)} loading={deleteUserLoading} />
      <ConfirmModal isOpen={!!deleteContactId} title="Delete Contact" message="This will permanently delete this contact."
        onConfirm={handleDeleteContact} onCancel={() => setDeleteContactId(null)} loading={deleteContactLoading} />
    </div>
  );
};

export default AdminDashboard;
