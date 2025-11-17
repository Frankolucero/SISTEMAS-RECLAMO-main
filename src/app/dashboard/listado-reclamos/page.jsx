// src/app/dashboard/listado-reclamos/page.jsx

import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getFilteredClaims } from '@/lib/data';
import Link from 'next/link';
import { Search, Eye, Edit, Trash2, ListFilter, Users } from 'lucide-react';
import Filtros from './Filtros'; // <-- 1. IMPORTA EL NUEVO COMPONENTE
import AssignButtonAndModal from './AssignButtonAndModal';
import DeleteButton from './DeleteButton'; // <-- 1. IMPORTAR
import EditClaimButton from './EditClaimButton'; // <-- 1. IMPORTAR
import ViewClaimModal from './ViewClaimModal'; // <-- 1. IMPORTAR
import UpdateDataModal from './UpdateDataModal'; // <-- ¡AÑADE ESTE!


// --- Funciones de ayuda para los estilos (las mismas del dashboard) ---
const getStatusClass = (status) => {
  switch (status) {
    case 'EN_PROCESO': return 'bg-purple-100 text-purple-700';
    case 'ASIGNADO': return 'bg-blue-100 text-blue-700';
    case 'PENDIENTE': return 'bg-yellow-100 text-yellow-700';
    case 'RESUELTO': return 'bg-green-100 text-green-700';
    default: return 'bg-gray-100 text-gray-700';
  }
};

const getUrgencyClass = (urgency) => {
  switch (urgency) {
    case 'Alta': return 'bg-red-100 text-red-700';
    case 'Urgente': return 'bg-red-700 text-white';
    case 'Media': return 'bg-yellow-100 text-yellow-700';
    case 'Baja': return 'bg-gray-100 text-gray-700';
    default: return 'bg-gray-100 text-gray-700';
  }
};
// --- Fin de funciones de ayuda ---

// --- COMPONENTE DE SERVIDOR PRINCIPAL ---
export default async function ListadoReclamosPage({ searchParams }) {
  // ✅ 1. Esperamos el objeto real (ya no es inmediato)
  const params = await searchParams;

  // 2. Obtener la sesión y el rol del usuario
  const session = await getServerSession(authOptions);
  const userRole = session?.user?.rol;

  // 3. Usamos los valores ya resueltos
  const filters = {
    estado: params.estado,
    categoria: params.categoria,
    query: params.query,
  };

  const { claims, pendingClaims } = await getFilteredClaims(filters, session);


  return (
    <div className="space-y-6">
      
      {/* --- 1. Caja de Reclamos Pendientes (SOLO MODERADOR) --- */}
      {userRole === 'MODERADOR' && pendingClaims.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-yellow-800 mb-4">
            Reclamos Pendientes de Asignación ({pendingClaims.length})
          </h2>
          <div className="space-y-4">
            {pendingClaims.map((claim) => (
              <div
                key={claim.id}
                className="bg-white p-4 rounded-lg border border-gray-200 flex justify-between items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-800">
                      {claim.numero}
                    </span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getUrgencyClass(claim.urgencia)}`}>
                      {claim.urgencia}
                    </span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getUrgencyClass(claim.urgencia)}`}>
                      {claim.categoria}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mt-1">{claim.descripcion}</p>
                  <p className="text-xs text-gray-500 mt-1">{`${claim.calle} ${claim.altura}, ${claim.barrio}`}</p>
                </div>
                {/* Por ahora, este botón es solo visual */}
                <AssignButtonAndModal claim={claim} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- 2. Caja del Listado Principal (Tabla y Filtros) --- */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Listado de Reclamos
        </h2>

        {/* --- Filtros (Visuales por ahora) --- */}
        <Filtros/>  

        {/* --- Tabla de Reclamos --- */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">N° Seguimiento</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Categoría</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ubicación</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Urgencia</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {claims.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                    No se encontraron reclamos con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                claims.map((claim) => (
                  <tr key={claim.id}>
                    <td className="px-6 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{claim.numero}</td>
                    <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-700">{claim.categoria}</td>
                    <td className="px-6 py-2 max-w-xs truncate text-sm text-gray-700" title={claim.descripcion}>{claim.descripcion}</td>
                    <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-700">{`${claim.calle} ${claim.altura}, ${claim.barrio}`}</td>
                    <td className="px-6 py-2 whitespace-nowrap">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getStatusClass(claim.estado)}`}>
                        {claim.estado.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-2 whitespace-nowrap">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getUrgencyClass(claim.urgencia)}`}>
                        {claim.urgencia}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2 flex">
                  <ViewClaimModal claimId={claim.id} />

                  {/* Botón de Editar ESTADO (para Externos y Moderadores) */}
                  <EditClaimButton 
                    claim={claim} 
                    userRole={userRole} 
                    isAssignedToUser={claim.asignadoAId === session.user.id}
                  />

                  {/* Botones SOLO para Moderador */}
                  {userRole === 'MODERADOR' && (
                    <>
                      {/* ¡NUEVO BOTÓN PARA EDITAR DATOS! */}
                      <UpdateDataModal claim={claim} /> 

                      <DeleteButton claimId={claim.id} />
                    </>
                  )}
                </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}