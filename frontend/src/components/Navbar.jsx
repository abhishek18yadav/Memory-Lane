import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { BookHeart, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const linkClass = ({ isActive }) =>
  `rounded-full px-3 py-1.5 text-sm transition-colors ${
    isActive ? 'bg-parchment text-ink' : 'text-ink-soft hover:text-ink'
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    await logout();
    toast.success('Signed out. See you soon!');
    navigate('/signin', { replace: true });
  }

  const firstName = user?.name?.split(' ')[0];

  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-ivory/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/landing" className="flex items-center gap-2 text-ink">
          <span className="grid size-9 place-items-center rounded-xl bg-sienna text-ivory shadow-sm">
            <BookHeart className="size-5" aria-hidden="true" />
          </span>
          <span className="font-hand text-3xl font-semibold leading-none">MemoryLane</span>
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          <NavLink to="/landing" className={linkClass}>
            Home
          </NavLink>
          {user?.isSubscribed ? (
            <NavLink to="/diary" className={linkClass}>
              My Diary
            </NavLink>
          ) : (
            <NavLink to="/payment" className={linkClass}>
              Subscribe
            </NavLink>
          )}

          <span className="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
          <span className="hidden text-sm text-ink-soft md:inline">Hi, {firstName}</span>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-ink transition-colors hover:border-sienna hover:text-sienna disabled:opacity-60"
          >
            <LogOut className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">{signingOut ? 'Signing out...' : 'Logout'}</span>
            <span className="sr-only sm:hidden">Logout</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
