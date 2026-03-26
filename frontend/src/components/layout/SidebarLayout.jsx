import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

const linkBase =
  "group flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition hover:bg-slate-100";

function Icon({ name, className = "" }) {
  const common = `h-4 w-4 ${className}`;
  switch (name) {
    case "dashboard":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 12h8V3H3v9zM13 21h8v-9h-8v9zM13 3v7h8V3h-8zM3 21h8v-7H3v7z" />
        </svg>
      );
    case "leads":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M16 11c1.66 0 3-1.34 3-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3z" />
          <path d="M7 20v-2a4 4 0 0 1 4-4h1" />
          <path d="M7 11c1.66 0 3-1.34 3-3S8.66 5 7 5 4 6.34 4 8s1.34 3 3 3z" />
          <path d="M13 20v-2a4 4 0 0 1 4-4h1" />
        </svg>
      );
    case "pipeline":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 4h6v6H4V4zM14 14h6v6h-6v-6z" />
          <path d="M4 20h6v-6H4v6zM14 4h6v6h-6V4z" />
          <path d="M10 8h4v8h-4V8z" />
        </svg>
      );
    case "companies":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 21h18" />
          <path d="M5 21V7l7-4 7 4v14" />
          <path d="M9 21v-8h6v8" />
        </svg>
      );
    case "contacts":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "tasks":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      );
    case "logout":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="M16 17l5-5-5-5" />
          <path d="M21 12H9" />
        </svg>
      );
    default:
      return null;
  }
}

export function SidebarLayout({ children }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  function onLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="flex">
        <aside className="hidden md:flex md:flex-col md:w-72 bg-white border-r border-slate-200">
          <div className="p-5 border-b border-slate-100">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-lg font-semibold text-slate-900">Mini CRM</div>
                <div className="text-xs text-slate-600 mt-1 truncate">
                  {user ? `Signed in as ${user.name}` : ""}
                </div>
              </div>
              <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm font-bold">
                CRM
              </div>
            </div>
          </div>

          <nav className="p-3 space-y-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `${linkBase} ${isActive ? "bg-slate-900 text-white" : "text-slate-700"}`
              }
            >
              <Icon name="dashboard" className={""} />
              Dashboard
            </NavLink>
            <NavLink
              to="/leads"
              className={({ isActive }) =>
                `${linkBase} ${isActive ? "bg-slate-900 text-white" : "text-slate-700"}`
              }
            >
              <Icon name="leads" />
              Leads
            </NavLink>
            <NavLink
              to="/deals"
              className={({ isActive }) =>
                `${linkBase} ${isActive ? "bg-slate-900 text-white" : "text-slate-700"}`
              }
            >
              <Icon name="pipeline" />
              Pipeline
            </NavLink>
            <NavLink
              to="/companies"
              className={({ isActive }) =>
                `${linkBase} ${isActive ? "bg-slate-900 text-white" : "text-slate-700"}`
              }
            >
              <Icon name="companies" />
              Companies
            </NavLink>
            <NavLink
              to="/contacts"
              className={({ isActive }) =>
                `${linkBase} ${isActive ? "bg-slate-900 text-white" : "text-slate-700"}`
              }
            >
              <Icon name="contacts" />
              Contacts
            </NavLink>
            <NavLink
              to="/tasks"
              className={({ isActive }) =>
                `${linkBase} ${isActive ? "bg-slate-900 text-white" : "text-slate-700"}`
              }
            >
              <Icon name="tasks" />
              Tasks
            </NavLink>
          </nav>

          <div className="mt-auto p-3 border-t border-slate-100">
            <Button
              variant="secondary"
              className="w-full justify-center"
              onClick={onLogout}
              type="button"
            >
              <Icon name="logout" className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </aside>

        <div className="flex-1">
          <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
            <div className="px-5 h-16 flex items-center gap-3">
              <div className="flex-1">
                <div className="relative max-w-xl">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                    Search
                  </span>
                  <Input className="pl-20 pr-3 h-10" placeholder="" disabled />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden sm:block text-xs text-slate-500">
                  {user ? user.email : ""}
                </div>
                <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center text-sm font-semibold">
                  {user?.name ? user.name[0].toUpperCase() : "U"}
                </div>
              </div>
            </div>
          </header>

          <main className="p-6 max-w-[1400px] mx-auto">{children}</main>
        </div>
      </div>
    </div>
  );
}

