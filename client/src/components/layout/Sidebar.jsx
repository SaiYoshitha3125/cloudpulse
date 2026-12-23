import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  AlertOctagon,
  Server,
  Users,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

const generalItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/incidents', label: 'Incidents', icon: AlertOctagon },
  { to: '/services', label: 'Services', icon: Server },
  { to: '/team', label: 'Team', icon: Users },
];

const toolItems = [{ to: '/settings', label: 'Settings', icon: Settings }];

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-3 left-3 z-40 w-56 bg-[#1A1918] text-[#F4F1EA] rounded-2xl flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:my-4 lg:ml-4 lg:h-[calc(100vh-2rem)] lg:sticky lg:top-4 shrink-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-[120%]'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-white/10">
          <NavLink to="/" className="text-lg font-bold tracking-tight text-[#F4F1EA]" onClick={onClose}>
            cloudpulse
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full text-[#9E978B] hover:text-white lg:hidden cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-4 space-y-6 overflow-y-auto">
          <div className="space-y-1">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A847C] mb-2">
              System
            </p>
            {generalItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                      isActive ? 'bg-white/10 text-white' : 'text-[#9E978B] hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="space-y-1">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A847C] mb-2">
              Tools
            </p>
            {toolItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                      isActive ? 'bg-white/10 text-white' : 'text-[#9E978B] hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        {/* Log out */}
        <div className="p-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-[#9E978B] hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Log out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
