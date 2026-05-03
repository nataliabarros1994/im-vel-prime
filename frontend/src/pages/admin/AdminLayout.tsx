import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Home, Building2, Users, MessageSquare, Calendar, LogOut } from "lucide-react";
import { useAuth } from "../../store/auth";
import { useEffect } from "react";

const items = [
  { to: "/admin", end: true, label: "Dashboard", Icon: Home },
  { to: "/admin/imoveis", label: "Imóveis", Icon: Building2 },
  { to: "/admin/leads", label: "Leads", Icon: MessageSquare },
  { to: "/admin/visitas", label: "Visitas", Icon: Calendar },
  { to: "/admin/corretores", label: "Corretores", Icon: Users },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  useEffect(() => {
    if (!user) nav("/login");
    else if (user.role !== "ADMIN" && user.role !== "AGENT") nav("/");
  }, [user, nav]);
  if (!user) return null;
  return (
    <div className="grid min-h-[calc(100vh-64px)] bg-slate-50 dark:bg-slate-950 lg:grid-cols-[240px_1fr]">
      <aside className="border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 lg:min-h-full">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Painel</div>
        <nav className="mt-3 flex flex-col gap-1">
          {items.map(({ to, end, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive
                    ? "bg-brand-50 text-brand-700 dark:bg-slate-800 dark:text-brand-300"
                    : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                }`
              }
            >
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
          <button
            onClick={() => {
              logout();
              nav("/");
            }}
            className="mt-4 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" /> Sair
          </button>
        </nav>
      </aside>
      <main className="p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
