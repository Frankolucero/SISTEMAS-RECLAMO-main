'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Loader2, AlertTriangle, Check, X } from 'lucide-react';

export default function DeleteButton({ claimId }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // ¡NUEVO! Estado para mostrar tu "mini ventanita"
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = async () => {
    // 1. Ya no hay window.confirm, solo empezamos a cargar
    setIsLoading(true);
    setError('');

    try {
      // 2. Llamar a la API de DELETE
      const res = await fetch(`/api/claims/${claimId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error('No se pudo eliminar el reclamo');
      }

      // 3. ¡Éxito! Refrescar los datos de la página
      setShowConfirm(false); // Cierra el popover
      router.refresh();

    } catch (err) {
      setError(err.message);
      setIsLoading(false); // Solo mostramos el error si falla
    }
  };

  const handleOpenConfirm = () => {
    setShowConfirm(true); // Muestra el popover
  };

  const handleCloseConfirm = () => {
    setShowConfirm(false); // Oculta el popover
    setError(''); // Limpia cualquier error
  };

  return (
    // Usamos 'relative' para posicionar el popover
    <div className="relative">
      
      {/* --- El Botón (Basura) --- */}
      {/* Ahora llama a handleOpenConfirm en lugar de handleDelete */}
      <button
        onClick={handleOpenConfirm}
        disabled={isLoading}
        className="
          w-10 h-10
          flex items-center justify-center
          rounded-md
          border border-gray-300
          bg-white
          text-red-600
          hover:bg-gray-50
          transition
          disabled:opacity-50
        "
        title="Eliminar"
      >
        {/* Mostramos el spinner aquí si está borrando */}
        {isLoading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <Trash2 className="h-5 w-5" />
        )}
      </button>

      {/* --- TU "MINI VENTANITA" (Popover de Confirmación) --- */}
      {showConfirm && !isLoading && (
        <div 
          className="
            absolute bottom-full left-1/2 -translate-x-1/2  // Posición: arriba y centrado
            mb-2 w-35 // Ancho de 256px
            bg-white border border-gray-300 rounded-lg shadow-xl
            z-20
            flex justify-center align-items
            
          "
        >
          <div className="p-2">
            {/* Encabezado */}
            
            {/* Botones Sí/No */}
            <div className="flex justify-end gap-3 ">
              <button
                onClick={handleCloseConfirm} // Botón "No"
                className="flex px-2 items-center gap-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                <X className="h-4 w-4" />
                No
              </button>
              <button
                onClick={handleDelete} // Botón "Sí"
                className="flex items-center gap-1.5 px-3 py-1 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
              >
                <Check className="h-4 w-4" />
                Si
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Muestra de error de API (si ocurre) */}
      {error && (
        <p className="text-xs text-red-500 absolute top-full mt-1">
          {error}
        </p>
      )}
    </div>
  );
}