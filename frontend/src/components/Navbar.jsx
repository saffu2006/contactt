import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, UserPlus, Users, Heart, Sun, Moon, LogOut, Contact, Crown, Bookmark, AlertTriangle, Info, MessageSquare } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { getImageUrl, getInitials } from '../utils/helpers';
import { useEffect, useState } from 'react';
import { messageService } from '../services/contactService';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/add-contact', icon: UserPlus, label: 'Add Contact' },
  { to: '/contacts', icon: Users, label: 'Contacts' },
  { to: '/favorites', icon: Heart, label: 'Favorites' },
  { to: '/bookmarks', icon: Bookmark, label: 'Bookmarks' },
  { to: '/messages', icon: MessageSquare, label: 'Messages', badge: true },
  { to: '/emergency', icon: AlertTriangle, label: 'Emergency', special: 'emergency' },
  { to: '/about', icon: Info, label: 'About' },
];

const Navbar = () => {
  const { dark, toggle } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetch = () => messageService.getUnreadCount().then(r => setUnreadCount(r.data.data.count)).catch(() => {});
    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = () => { logout(); navigate('/login'); };
  const profilePath = user?.role === 'ADMIN' ? '/admin' : '/profile';

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Contact className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent hidden lg:block">
              ContactHub
            </span>
          </div>

          {/* Nav Links */}
          <div className="flex items-center gap-0.5 overflow-x-auto">
            {navItems.map(({ to, icon: Icon, label, special, badge }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `relative flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 ${
                    special === 'emergency'
                      ? isActive
                        ? 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400'
                        : 'text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20'
                      : isActive
                        ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-400'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="hidden xl:block">{label}</span>
                {badge && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-violet-600 text-white text-xs flex items-center justify-center font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </NavLink>
            ))}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={toggle}
              className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
            >
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            <NavLink
              to={profilePath}
              className={({ isActive }) =>
                `flex items-center gap-2 px-2 py-1.5 rounded-xl transition-all duration-200 ${
                  isActive ? 'ring-2 ring-violet-500' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                }`
              }
            >
              <div className="relative">
                {user?.profileImage ? (
                  <img src={getImageUrl(user.profileImage)} alt={user.username}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-violet-500/30" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
                    {getInitials(user?.username)}
                  </div>
                )}
                {user?.role === 'ADMIN' && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-rose-500 to-pink-600 rounded-full flex items-center justify-center">
                    <Crown className="w-2.5 h-2.5 text-white" />
                  </div>
                )}
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden xl:block">
                {user?.username}
              </span>
            </NavLink>

            <button onClick={handleLogout}
              className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-all duration-200"
              title="Logout">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
