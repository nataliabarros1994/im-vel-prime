import { Link, NavLink, useNavigate } from "react-router-dom";
import { Home, Menu, X, Sun, Moon, LogOut, User as UserIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "../store/auth";
import { company } from "../lib/api";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(document.documentElement.classList.contains("dark"));
  const { user, logout } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  const links = [
    { to: "/", label: "Início" },
    { to: "/imoveis", label: "Imóveis" },
    { to: "/imoveis?purpose=SALE", label: "Comprar" },
    { to: "/imoveis?purpose=RENT", label: "Alugar" },
    { to: "/blog", label: "Blog" },
    { to: "/contato", label: "Contato" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80" role="banner">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Home className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-extrabold tracking-tight">ImóvelPrime</div>
            <div className="hidden text-[10px] uppercase tracking-wider text-slate-500 sm:block">
              Negócios Imobiliários
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Menu principal">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? "text-brand-600 dark:text-brand-300"
                    : "text-slate-700 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-300"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={() => setDark(!dark)} className="btn-ghost" aria-label="Alternar tema">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {user ? (
            <div className="hidden items-center gap-2 lg:flex">
              {(user.role === "ADMIN" || user.role === "AGENT") && (
                <Link to="/admin" className="btn-secondary">
                  Painel
                </Link>
              )}
              <Link to="/cliente" className="btn-ghost">
                <UserIcon className="h-4 w-4" />
                {user.name.split(" ")[0]}
              </Link>
              <button
                onClick={() => {
                  logout();
                  nav("/");
                }}
                className="btn-ghost"
                aria-label="Sair"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="hidden btn-primary lg:inline-flex">
              Entrar
            </Link>
          )}
          <button
            onClick={() => setOpen(!open)}
            className="btn-ghost lg:hidden"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div id="mobile-menu" className="border-t border-slate-200 bg-white px-4 pb-4 lg:hidden dark:border-slate-800 dark:bg-slate-950" role="navigation" aria-label="Menu mobile">
          <div className="flex flex-col gap-1 pt-2">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-brand-50 text-brand-700 dark:bg-slate-800 dark:text-brand-300"
                      : "text-slate-700 dark:text-slate-200"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            {user ? (
              <>
                {(user.role === "ADMIN" || user.role === "AGENT") && (
                  <Link to="/admin" onClick={() => setOpen(false)} className="btn-secondary mt-2">
                    Painel
                  </Link>
                )}
                <Link to="/cliente" onClick={() => setOpen(false)} className="btn-ghost mt-1">
                  Minha Área
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setOpen(false);
                    nav("/");
                  }}
                  className="btn-ghost mt-1"
                >
                  Sair
                </button>
              </>
            ) : (
              <Link to="/login" onClick={() => setOpen(false)} className="btn-primary mt-2">
                Entrar
              </Link>
            )}
            <p className="mt-3 text-xs text-slate-500">{company.phone}</p>
          </div>
        </div>
      )}
    </header>
  );
}
