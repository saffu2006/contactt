import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { contactService } from '../services/contactService';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import { PageLoader } from '../components/Spinner';
import { Users, Heart, UserPlus, TrendingUp, Clock, ArrowRight, Star, BarChart2, Building2 } from 'lucide-react';
import { formatDate } from '../utils/helpers';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadialBarChart, RadialBar, Cell, PieChart, Pie, Legend,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';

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

const FIELD_COLORS = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b'];
const COMPANY_COLORS = ['#7c3aed', '#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2 shadow-lg text-sm">
        <p className="font-semibold text-gray-900 dark:text-gray-100">{label}</p>
        <p className="text-violet-600 dark:text-violet-400">{payload[0].value} contacts</p>
      </div>
    );
  }
  return null;
};

const DashboardPage = () => {
  const { user } = useAuth();
  const { dark } = useTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    contactService.getStats()
      .then((res) => setStats(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const axisColor = dark ? '#6b7280' : '#9ca3af';
  const gridColor = dark ? '#1f2937' : '#f3f4f6';

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-700 p-8 text-white shadow-2xl shadow-violet-500/20">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djZoNnYtNmgtNnptMCAwdi02aC02djZoNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-violet-200 font-medium">{greeting},</p>
            <h1 className="text-4xl font-bold mt-1">{user?.username} 👋</h1>
            <p className="text-violet-200 mt-2 max-w-md">
              You have <span className="text-white font-bold">{stats?.total || 0}</span> contacts and{' '}
              <span className="text-white font-bold">{stats?.favorites || 0}</span> favorites saved.
            </p>
            <Link to="/add-contact" className="inline-flex items-center gap-2 mt-4 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-semibold px-5 py-2.5 rounded-xl transition-all duration-200 border border-white/30">
              <UserPlus className="w-4 h-4" /> Add New Contact
            </Link>
          </div>
          <div className="hidden md:flex items-center justify-center w-32 h-32 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
            <TrendingUp className="w-16 h-16 text-white/80" />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon={Users} label="Total Contacts" value={stats?.total || 0} color="text-violet-600 dark:text-violet-400" bg="bg-violet-100 dark:bg-violet-900/30" />
        <StatCard icon={Heart} label="Favorites" value={stats?.favorites || 0} color="text-rose-600 dark:text-rose-400" bg="bg-rose-100 dark:bg-rose-900/30" />
        <StatCard icon={Clock} label="Added This Month" value={stats?.monthlyData?.[5]?.count || 0} color="text-emerald-600 dark:text-emerald-400" bg="bg-emerald-100 dark:bg-emerald-900/30" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Monthly Bar Chart */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2 mb-6">
            <BarChart2 className="w-5 h-5 text-violet-600" /> Contacts Added (Last 6 Months)
          </h2>
          {stats?.total === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-400 dark:text-gray-500 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats?.monthlyData || []} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: dark ? '#1f2937' : '#f5f3ff', radius: 8 }} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {(stats?.monthlyData || []).map((_, i) => (
                    <Cell key={i} fill={i === 5 ? '#7c3aed' : '#c4b5fd'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Field Completion Radial Chart */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-indigo-600" /> Contact Profile Completion
          </h2>
          {stats?.total === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-400 dark:text-gray-500 text-sm">No data yet</div>
          ) : (
            <div className="space-y-3">
              {(stats?.fieldStats || []).map(({ field, count }, i) => {
                const pct = stats?.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                return (
                  <div key={field}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{field}</span>
                      <span className="text-sm font-bold" style={{ color: FIELD_COLORS[i] }}>{pct}% <span className="text-gray-400 font-normal">({count}/{stats?.total})</span></span>
                    </div>
                    <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, backgroundColor: FIELD_COLORS[i] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Top Companies + Recent Contacts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Top Companies Pie */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2 mb-4">
            <Building2 className="w-5 h-5 text-emerald-600" /> Top Companies
          </h2>
          {!stats?.topCompanies?.length ? (
            <div className="flex items-center justify-center h-48 text-gray-400 dark:text-gray-500 text-sm">No company data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={stats.topCompanies.map(c => ({ ...c, displayCount: c.count === 0 ? 1 : c.count }))}
                  dataKey="displayCount"
                  nameKey="name"
                  cx="50%" cy="50%"
                  outerRadius={80} innerRadius={45} paddingAngle={3}
                >
                  {stats.topCompanies.map((_, i) => <Cell key={i} fill={COMPANY_COLORS[i % COMPANY_COLORS.length]} />)}
                </Pie>
                <Tooltip
                  formatter={(v, n, props) => [props.payload.count === 0 ? 'Default' : props.payload.count, n]}
                  contentStyle={{ borderRadius: '12px', border: 'none', background: dark ? '#1f2937' : '#fff', color: dark ? '#f3f4f6' : '#111' }}
                />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: dark ? '#d1d5db' : '#374151', fontSize: 12 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent Contacts */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Clock className="w-5 h-5 text-violet-600" /> Recent Contacts
            </h2>
            <Link to="/contacts" className="text-sm text-violet-600 dark:text-violet-400 font-semibold hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats?.recent?.length === 0 ? (
            <div className="text-center py-10">
              <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No contacts yet</p>
              <Link to="/add-contact" className="btn-primary inline-flex items-center gap-2 mt-4 text-sm">
                <UserPlus className="w-4 h-4" /> Add your first contact
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {stats?.recent?.map((contact) => (
                <div key={contact.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <Avatar src={contact.image} name={contact.fullName} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm truncate">{contact.fullName}</p>
                      {contact.isFavorite && <Star className="w-3 h-3 text-amber-500 fill-amber-500 flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{contact.email || contact.phone || contact.company || 'No details'}</p>
                  </div>
                  <span className="text-xs text-gray-400 dark:text-gray-500 flex-shrink-0">{formatDate(contact.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
