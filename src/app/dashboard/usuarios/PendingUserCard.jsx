'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation'; // Importamos useRouter
import { UserCircle, Mail, Phone, MapPin, Check, X, Loader2 } from 'lucide-react'; // Importamos Loader2


// (Función getRoleClass igual que antes)
const getRoleClass = (role) => {
  return role === 'MODERADOR'
    ? 'bg-purple-100 text-purple-700'
    : 'bg-blue-100 text-blue-700';
};

export default function PendingUserCard({ user }) {
  const router = useRouter(); // Hook para refrescar la página
  const [isLoading, setIsLoading] = useState(null); // 'approve', 'reject', o null
  const [error, setError] = useState('');

  // --- FUNCIÓN PARA APROBAR ---
  const handleApprove = async () => {
    setIsLoading('approve');
    setError('');

    try {
      const res = await fetch(`/api/users/${user.id}/approve`, {
        method: 'PUT',
      });

      if (!res.ok) {
        throw new Error('No se pudo aprobar al usuario');
      }

      // ¡Éxito! Refrescamos los datos de la página
      router.refresh(); 

    } catch (err) {
      setError(err.message);
      setIsLoading(null);
    }
    // No reseteamos isLoading para que el componente desaparezca
  };

  // --- FUNCIÓN PARA RECHAZAR ---
  const handleReject = async () => {
    // Confirmación para evitar errores
    if (!confirm(`¿Estás seguro de que quieres rechazar y eliminar a ${user.nombre}? Esta acción no se puede deshacer.`)) {
      return;
    }
    
    setIsLoading('reject');
    setError('');

    try {
      const res = await fetch(`/api/users/${user.id}/reject`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error('No se pudo rechazar al usuario');
      }

      // ¡Éxito! Refrescamos los datos de la página
      router.refresh();

    } catch (err) {
      setError(err.message);
      setIsLoading(null);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      {/* ... (La info del usuario (avatar, email, etc) es igual que antes) ... */}
      <div className="flex items-start gap-4">
        <UserCircle className="h-10 w-10 text-gray-400 flex-shrink-0" />
        <div>
          {/* Nombre y Rol */}
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-gray-800">
              {user.nombre} {user.apellido}
            </h3>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getRoleClass(
                user.rolSolicitado
              )}`}
            >
              {user.rolSolicitado.toLowerCase()}
            </span>
          </div>
          
          {/* Datos de Contacto */}
          <div className="mt-2 space-y-1 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-gray-400" />
              <span>{user.email}</span>
            </div>
            {user.telefono && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-400" />
                <span>{user.telefono}</span>
              </div>
            )}
            {user.area?.nombre && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span>Área: {user.area.nombre}</span>
              </div>
            )}
          </div>
          {/* Mensaje de error (si falla la API) */}
          {error && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}
        </div>
      </div>


      {/* --- Botones de Acción (Actualizados con estado de carga) --- */}
      <div className="flex-shrink-0 flex items-center gap-3 w-full md:w-auto">
        <button
          onClick={handleApprove}
          disabled={isLoading} // Deshabilitado mientras carga
          className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 disabled:opacity-50"
        >
          {isLoading === 'approve' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Check className="h-4 w-4" />
          )}
          Aprobar
        </button>
        <button
          onClick={handleReject}
          disabled={isLoading} // Deshabilitado mientras carga
          className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 disabled:opacity-50"
        >
          {isLoading === 'reject' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <X className="h-4 w-4" />
          )}
          Rechazar
        </button>
      </div>
    </div>
  );
}