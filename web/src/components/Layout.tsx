import { NavLink, Outlet } from 'react-router-dom';
import { cx } from './ui';

const nav = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/tests', label: 'Tests' },
  { to: '/agents', label: 'Agents' },
  { to: '/runs', label: 'Run history' },
];

const Brand = () => (
  <div className="flex items-center gap-2 px-2">
    <span className="grid h-5 w-5 place-items-center rounded bg-fg text-[11px] font-bold text-bg">V</span>
    <span className="text-[13px] font-semibold tracking-[0.18em]">VERIQ</span>
  </div>
);

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cx('rounded-md px-2.5 py-1.5 text-[13px] transition-colors', isActive ? 'bg-raised text-fg' : 'text-muted hover:text-fg');

export default function Layout() {
  return (
    <div className="min-h-screen md:flex">
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-line px-3 py-5 md:flex">
        <Brand />
        <nav className="mt-8 flex flex-col gap-0.5">
          {nav.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={linkClass}>{n.label}</NavLink>)}
        </nav>
        <p className="mt-auto px-2 text-xs text-dim">Agent Playground · MVP</p>
      </aside>
      <header className="flex items-center gap-4 overflow-x-auto border-b border-line px-4 py-3 md:hidden">
        <Brand />
        <nav className="flex gap-1">
          {nav.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={linkClass}>{n.label}</NavLink>)}
        </nav>
      </header>
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-10"><Outlet /></div>
      </main>
    </div>
  );
}
