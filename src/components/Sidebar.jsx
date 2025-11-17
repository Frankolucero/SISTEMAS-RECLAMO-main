// src/components/Sidebar.jsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import {
  Home,
  PlusCircle,
  ListOrdered,
  BarChart2,
  Users,
} from 'lucide-react';

const allNavLinks = [
  { name: 'Inicio', href: '/dashboard', icon: Home, roles: ['MODERADOR', 'EXTERNO'] },
  { name: 'Crear Reclamo', href: '/dashboard/crear-reclamo', icon: PlusCircle, roles: ['MODERADOR'] },
  { name: 'Listado Reclamos', href: '/dashboard/listado-reclamos', icon: ListOrdered, roles: ['MODERADOR', 'EXTERNO'] },
  { name: 'Información Estadística', href: '/dashboard/informacion-estadistica', icon: BarChart2, roles: ['MODERADOR', 'EXTERNO'] },
  { name: 'Usuarios', href: '/dashboard/usuarios', icon: Users, roles: ['MODERADOR'] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const userRole = session?.user?.rol;

  // 🔥 Usuarios pendientes
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    async function loadPendingUsers() {
      if (userRole !== 'MODERADOR') return;

      try {
        const res = await fetch('/api/users/pendientes');
        if (!res.ok) return;

        const data = await res.json();
        setPendingCount(data.count || 0);
      } catch {
        console.error('Error cargando usuarios pendientes');
      }
    }

    loadPendingUsers();
    loadPendingUsers();
  }, [userRole]);

  const visibleLinks = allNavLinks.filter((link) =>
    link.roles.includes(userRole)
  );

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex-shrink-0">
      <div className="h-full flex flex-col">
        
        {/* Info del Rol */}
        <div className="p-4 border-b border-gray-200">
          <span className="text-xs font-semibold text-gray-500 capitalize">
            {userRole ? userRole.toLowerCase() : 'Usuario'}
          </span>
        </div>

        {/* Navegación */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-2">
            {visibleLinks.map((link) => {
              const isActive = pathname === link.href;
              const Icon = link.icon;

              return (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className={`
                      flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium
                      ${
                        isActive
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }
                    `}
                  >
                    <div className="flex items-center">
                      <Icon className="h-5 w-5 mr-3" />
                      {link.name}
                    </div>

                    {/* 🟠 Badge SOLO para "Usuarios" */}
                    {link.name === 'Usuarios' && pendingCount > 0 && (
                      <span className="bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                        {pendingCount}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
