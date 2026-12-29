import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Images, LayoutDashboard, LogOut, Package, Store, Tag } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { endAdminSession } from '../../lib/adminAuth';

const LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard de Vendas', icon: LayoutDashboard },
  { to: '/admin/produtos', label: 'Gerenciar Produtos', icon: Package },
  { to: '/admin/promocoes', label: 'Promoções e Cupons', icon: Tag },
  { to: '/admin/anuncios', label: 'Anúncios e Banners', icon: Images },
];

export const AdminLayout: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const logout = () => {
    endAdminSession();
    onLogout();
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#2B2B2B]">
      <div className="h-1 bg-[#C81E1E]" />
      <div className="mx-auto flex min-h-[calc(100vh-4px)] max-w-[1440px]">
        <aside className="sticky top-0 hidden h-[calc(100vh-4px)] w-[270px] shrink-0 flex-col border-r border-[#EAE6DF] bg-white md:flex">
          <div className="border-b border-[#EAE6DF] px-6 py-6">
            <BrandLogo variant="crimson" />
            <p className="mt-4 text-[11px] font-semibold tracking-[0.2em] text-[#C5A059] uppercase">
              Painel Admin
            </p>
          </div>
          <nav className="flex flex-1 flex-col gap-1 px-3 py-4" aria-label="Seções do painel">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm transition ${
                    isActive
                      ? 'bg-[#C81E1E] font-semibold text-white'
                      : 'text-[#2B2B2B] hover:bg-[#FAFAFA]'
                  }`
                }
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="space-y-2 border-t border-[#EAE6DF] px-4 py-4">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-[10px] px-3 py-2 text-sm text-[#2B2B2B] hover:bg-[#FAFAFA]"
            >
              <Store className="h-4 w-4 text-[#C5A059]" />
              Ver loja
            </Link>
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-sm text-[#6E6E6E] hover:bg-[#FAFAFA] hover:text-[#C81E1E] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="sticky top-0 z-20 border-b border-[#EAE6DF] bg-white/95 backdrop-blur md:hidden">
            <div className="flex items-center justify-between px-4 py-3">
              <BrandLogo variant="crimson" compact />
              <button type="button" onClick={logout} className="text-xs font-semibold text-[#C81E1E] cursor-pointer">
                Sair
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto px-4 pb-3">
              {LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium ${
                      isActive ? 'bg-[#C81E1E] text-white' : 'bg-[#FAFAFA] text-[#2B2B2B]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <Link
                to="/"
                className="shrink-0 rounded-full bg-[#FAFAFA] px-3.5 py-1.5 text-xs font-medium text-[#2B2B2B]"
              >
                Ver loja
              </Link>
            </div>
          </div>
          <main className="px-4 py-6 sm:px-8 sm:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
