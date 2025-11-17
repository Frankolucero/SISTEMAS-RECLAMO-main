// src/app/dashboard/usuarios/page.jsx

import { getUsersPageData } from '@/lib/data';
import { User, Users, BarChart3, FileText, UserCircle, AlertTriangle, Activity } from 'lucide-react';
import Image from 'next/image'; // Usaremos Image para los avatares
import PendingUserCard from './PendingUserCard'; // <-- 1. IMPORTA EL NUEVO COMPONENTE

// --- Funciones de ayuda para los estilos ---
const getRoleClass = (role) => {
  switch (role) {
    case 'MODERADOR':
      return 'bg-purple-100 text-purple-700';
    case 'EXTERNO':
      return 'bg-blue-100 text-blue-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const statsCards = [
  { id: 'mod', title: 'Moderadores', icon: User, color: 'text-purple-500' },
  { id: 'ext', title: 'Usuarios Externos', icon: Users, color: 'text-blue-500' },
  { id: 'act', title: 'Total Usuarios Activos', icon: BarChart3, color: 'text-green-500' },
];

export default async function UsuariosPage() {
  // 1. Obtenemos todos los datos del servidor
  const { stats, users, activity, pendingUsers } = await getUsersPageData();

  // Mapeamos los datos a las tarjetas
  const cardData = {
    mod: stats.moderadores,
    ext: stats.externos,
    act: stats.activos,
  };

  const getActivityAction = (claim) => {
    // Comparamos si createdAt y updatedAt son (casi) iguales
    const timeDiff = new Date(claim.updatedAt).getTime() - new Date(claim.createdAt).getTime();

    if (timeDiff < 2000) { // Menos de 2 segundos de diferencia = Creación
      return 'Reclamo Creado';
    }

    // Si no, es una actualización
    return `Actualizado a: ${claim.estado.replace('_', ' ')}`;
  };
  // --- FIN DE LA FUNCIÓN ---

  return (
    <div className="space-y-8">
      {/* Título */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Gestión de Usuarios</h1>
        <p className="text-gray-600">Administración y seguimiento de usuarios del sistema</p>
      </div>

      {/* --- 3. ¡NUEVA SECCIÓN DE PENDIENTES! --- */}
      {pendingUsers.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-orange-800 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Solicitudes Pendientes de Aprobación ({pendingUsers.length})
          </h2>
          {/* Mapeamos los usuarios pendientes al nuevo componente */}
          {pendingUsers.map((user) => (
            <PendingUserCard key={user.id} user={user} />
          ))}
        </div>
      )}
      {/* --- FIN DE LA NUEVA SECCIÓN --- */}

      {/* --- 1. Tarjetas de Estadísticas --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statsCards.map((card) => (
          <div key={card.id} className="bg-white p-6 rounded-lg shadow flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{card.title}</p>
              <p className="text-3xl font-bold text-gray-800">{cardData[card.id]}</p>
            </div>
            <div className={`p-3 rounded-xl ${card.color.replace('text-', 'bg-').replace('500', '100')}`}>
              <card.icon className={`h-6 w-6 ${card.color}`} />
            </div>
          </div>
        ))}
      </div>

      {/* --- 2. Listado de Usuarios (Tabla) --- */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-800">Listado de Usuarios</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Área</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Asignados</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">En Proceso</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Resueltos</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Última Actividad</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id}>
                  {/* Usuario (Avatar, Nombre, Email, Tel) */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        {/* (Podrías añadir un campo 'avatarUrl' al usuario en el futuro) */}
                        <span className="flex items-center justify-center h-10 w-10 rounded-full bg-gray-200 text-gray-600">
                          <UserCircle className="h-6 w-6" />
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{user.nombre} {user.apellido}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                        <div className="text-sm text-gray-500">{user.telefono || ''}</div>
                      </div>
                    </div>
                  </td>
                  {/* Rol */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getRoleClass(user.rol)}`}>
                      {user.rol.charAt(0) + user.rol.slice(1).toLowerCase()}
                    </span>
                  </td>
                  {/* Área */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {user.area?.nombre || '-'}
                  </td>
                  {/* Contadores */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-center">{user.counts.ASIGNADO}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-center">{user.counts.EN_PROCESO}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-center">{user.counts.RESUELTO}</td>
                  {/* Última Actividad */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {user.lastLogin 
                      ? new Date(user.lastLogin).toLocaleDateString('es-AR') // Formato dd/mm/aaaa
                      : 'Sin actividad'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- 3. Actividad Reciente (¡ESTE ES EL CÓDIGO CORRECTO!) --- */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Actividad Reciente</h2>
        <div className="space-y-4">
          
          {/* 'activity' es la variable que viene de getUsersPageData */}
          {activity.length === 0 ? (
            <p className="text-sm text-gray-500">No hay actividad reciente.</p>
          ) : (
            // 'activity' ahora es una lista de ActivityLog
            activity.map((log) => (
              <div key={log.id} className="flex items-start gap-3 border-b border-gray-100 pb-3 last:border-b-0">
                
                {/* Icono de la actividad */}
                <div className="flex-shrink-0 mt-1">
                  <span className={`flex items-center justify-center h-8 w-8 rounded-full ${
                    log.estadoNuevo === 'CREADO' || log.estadoNuevo === 'PENDIENTE' 
                      ? 'bg-blue-50 text-blue-600' 
                      : 'bg-purple-50 text-purple-600'
                  }`}>
                    <Activity className="h-4 w-4" /> 
                  </span>
                </div>
                
                {/* Detalles del Log */}
                <div>
                  {/* Línea 1: Quién y Qué (N° de Reclamo) */}
                  <p className="text-sm text-gray-800">
                    <span className="font-bold">{log.user.nombre} {log.user.apellido}</span>
                    <span className="text-gray-600"> actualizó el reclamo </span>
                    <span className="font-semibold">{log.claim?.numero || 'Reclamo borrado'}</span>
                  </p>
                  
                  {/* Línea 2: La Acción (Tipo y Descripción) */}
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold text-blue-700">
                      Acción: {log.estadoNuevo.replace('_', ' ')}
                    </span>
                    <span className="text-gray-500"> - (Cat: {log.claim?.categoria || 'N/A'})</span>
                  </p>
                  <p className="text-sm text-gray-600 italic mt-1">
                    "{log.texto}"
                  </p>
                  
                  {/* Línea 3: Cuándo (Hora) */}
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(log.createdAt).toLocaleString('es-AR')}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}