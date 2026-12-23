import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Bell, Search, User, Settings, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { notificationService } from '../../services/teamService';
import { formatRelativeTime } from '../../utils/formatters';

const searchScopes = [
  { key: 'incidents', label: 'Incidents', path: '/incidents' },
  { key: 'services', label: 'Services', path: '/services' },
  { key: 'team', label: 'Team', path: '/team' },
];

export default function Header({ onMenuClick }) {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [scope, setScope] = useState('incidents');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const res = await notificationService.getAll();
      setNotifications(res.data?.notifications || []);
      setUnreadCount(res.data?.unreadCount || 0);
    } catch {
      // Ignore background errors
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const target = searchScopes.find((s) => s.key === scope) || searchScopes[0];
    const q = searchQuery.trim();
    navigate(q ? `${target.path}?search=${encodeURIComponent(q)}` : target.path);
  };

  const handleMarkRead = async (notif) => {
    if (!notif.read) {
      try {
        await notificationService.markAsRead(notif._id);
        setNotifications((prev) =>
          prev.map((n) => (n._id === notif._id ? { ...n, read: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // Ignore
      }
    }
    setNotifOpen(false);
    if (notif.incident?._id) {
      navigate(`/incidents/${notif.incident._id}`);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      toast.error('Failed to mark notifications as read');
    }
  };

  return (
    <header className="px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 max-w-2xl">
        <button
          type="button"
          onClick={onMenuClick}
          className="p-2.5 rounded-full bg-[#FAF8F4] border border-[#D6D0C4] text-[#1A1918] lg:hidden cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Pill Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex-1 flex items-center gap-2 bg-[#FAF8F4] border border-[#D6D0C4] rounded-full p-1.5"
        >
          <button
            type="submit"
            className="w-8 h-8 rounded-full bg-[#1A1918] flex items-center justify-center text-[#F4F1EA] shrink-0 cursor-pointer hover:bg-[#33312E]"
            aria-label="Search"
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-[#1A1918] placeholder-[#8A847C] focus:outline-none px-1"
          />

          <div className="hidden md:flex items-center gap-1.5 pr-1">
            <span className="text-[11px] text-[#8A847C] mr-1">In:</span>
            {searchScopes.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setScope(item.key)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                  scope === item.key
                    ? 'bg-[#1A1918] text-[#F4F1EA]'
                    : 'border border-dashed border-[#C9C2B6] text-[#6E6A63] hover:text-[#1A1918]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </form>
      </div>

      {/* Circular Charcoal Action Buttons */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => navigate('/settings')}
          title="Profile"
          className="w-9 h-9 rounded-full bg-[#1A1918] text-[#F4F1EA] flex items-center justify-center hover:bg-[#33312E] transition-colors cursor-pointer"
        >
          <User className="w-4 h-4" />
        </button>

        {/* Notifications */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            title="Notifications"
            className="relative w-9 h-9 rounded-full bg-[#1A1918] text-[#F4F1EA] flex items-center justify-center hover:bg-[#33312E] transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#EAE5DC] border border-[#1A1918] text-[10px] font-bold text-[#1A1918] flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[#FAF8F4] border border-[#D6D0C4] rounded-2xl shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-[#D6D0C4] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#1A1918]">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1A1918] hover:underline cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[#D6D0C4]/60">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[#6E6A63]">
                    No notifications yet
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n._id}
                      type="button"
                      onClick={() => handleMarkRead(n)}
                      className={`w-full text-left px-4 py-3 hover:bg-[#EAE5DC]/50 transition-colors cursor-pointer ${
                        !n.read ? 'bg-[#EAE5DC]/70' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs text-[#1A1918] leading-relaxed">{n.message}</p>
                        {!n.read && (
                          <span className="w-2 h-2 rounded-full bg-[#1A1918] shrink-0 mt-1" />
                        )}
                      </div>
                      <span className="block mt-1 text-[11px] text-[#8A847C]">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/settings')}
          title="Settings"
          className="w-9 h-9 rounded-full bg-[#1A1918] text-[#F4F1EA] flex items-center justify-center hover:bg-[#33312E] transition-colors cursor-pointer"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
