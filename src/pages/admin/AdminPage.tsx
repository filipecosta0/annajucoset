import React, { useMemo, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminBanners } from './AdminBanners';
import { AdminLayout } from './AdminLayout';
import { AdminLogin } from './AdminLogin';
import { AdminProducts } from './AdminProducts';
import { AdminPromos } from './AdminPromos';
import { isAdminSessionValid } from '../../lib/adminAuth';

export const AdminPage: React.FC = () => {
  const [authed, setAuthed] = useState(isAdminSessionValid);
  const session = useMemo(() => authed, [authed]);

  if (!session) return <AdminLogin onSuccess={() => setAuthed(true)} />;

  return (
    <Routes>
      <Route element={<AdminLayout onLogout={() => setAuthed(false)} />}>
        <Route index element={<Navigate to="produtos" replace />} />
        <Route path="produtos" element={<AdminProducts />} />
        <Route path="promocoes" element={<AdminPromos />} />
        <Route path="anuncios" element={<AdminBanners />} />
      </Route>
    </Routes>
  );
};
