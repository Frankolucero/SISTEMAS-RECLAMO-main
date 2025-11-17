'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Edit, X, Loader2, Send, Trash } from 'lucide-react';

// Los 5 estados que definiste
const estados = ['PENDIENTE', 'ASIGNADO', 'EN_PROCESO', 'RESUELTO', 'CERRADO'];

export default function EditClaimButton({ claim, userRole, isAssignedToUser }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Estados del formulario del modal
  const [nuevoEstado, setNuevoEstado] = useState(claim.estado);
  const [descripcion, setDescripcion] = useState('');
  
const [responsableInput, setResponsableInput] = useState('');
  const [responsables, setResponsables] = useState([]);

  // --- Lógica de permisos ---
  // ¿Puede el usuario editar este reclamo?
  const canEdit = 
    userRole === 'MODERADOR' || // El Moderador siempre puede
    (userRole === 'EXTERNO' && isAssignedToUser); // El Externo solo si está asignado a él

  if (!canEdit) {
    // Si no puede editar, no renderizamos nada (ni el botón)
    return null; 
    // (O puedes mostrar un botón deshabilitado si prefieres)
    // return <button disabled><Edit className="h-5 w-5 text-gray-300" /></button>
  }

  // --- ¡NUEVA FUNCIÓN! ---
  // Se dispara al presionar una tecla en el input de responsables
  const handleResponsableKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Evita que el formulario se envíe
      const newResponsable = responsableInput.trim();
      
      if (newResponsable && !responsables.includes(newResponsable)) {
        setResponsables([...responsables, newResponsable]); // Añade a la lista
        setResponsableInput(''); // Limpia el input
      }
    }
  };

  // Función para quitar un responsable de la lista
  const removeResponsable = (index) => {
    setResponsables(responsables.filter((_, i) => i !== index));
  };

  // --- Manejo del Modal ---
  const handleOpenModal = () => setIsOpen(true);
  const handleCloseModal = () => {
    setIsOpen(false);
    setError('');
    setDescripcion('');
    setNuevoEstado(claim.estado); // Resetea el estado
    setResponsables([]); // <-- Limpiar la lista al cerrar
    setResponsableInput('');
  };

  // --- Manejo de la API ---
  const handleSubmit = async () => {
    if (!descripcion) {
      setError('Debes añadir una descripción de la actividad.');
      return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/claims/${claim.id}/activity`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nuevoEstado: nuevoEstado,
          descripcion: descripcion,
          responsables: responsables, // <-- ¡ENVÍA LA LISTA DE RESPONSABLES!
        }),
      });

      if (!res.ok) {
        throw new Error('Error al guardar la actividad');
      }

      // ¡Éxito!
      handleCloseModal();
      router.refresh(); // Refresca la página para ver el nuevo estado

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* --- El Botón (Lápiz) --- */}
      <button
  onClick={handleOpenModal}
  className="
    w-10 h-10               /* Tamaño cuadrado */
    flex items-center justify-center
    rounded-md            /* Bordes redondeados */
    border border-gray-300  /* Borde gris claro */
    bg-white                /* Fondo blanco */
    text-green-600          /* Ícono verde */
    hover:bg-gray-50        /* Hover suave */
    transition
                
  "
    title="Editar / Actualizar Estado"
>
  <Edit className="h-5 w-5" />
</button>


      {/* --- El Modal --- */}
      {isOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center 
                  bg-gray-900/35 backdrop-blur-sm p-4"onClick={handleCloseModal} >
    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg" onClick={(e) => e.stopPropagation()} >
            
            {/* Encabezado */}
            <div className="flex justify-between items-center mb-4 border-b pb-3">
              <h2 className="text-lg font-semibold text-gray-800">
                Actualizar Reclamo: {claim.numero}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Formulario del Modal */}
            <div className="space-y-4">
              {/* Selector de Estado */}
              <div>
                <label htmlFor="estado" className="block text-sm font-medium text-gray-700 mb-1">
                  Cambiar Estado a:
                </label>
                <select
                  id="estado"
                  value={nuevoEstado}
                  onChange={(e) => setNuevoEstado(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black bg-white"
                >
                  {estados.map((estado) => (
                    <option key={estado} value={estado}>
                      {estado.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              {/* Descripción de la Actividad */}
              <div>
                <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción de la Actividad *
                </label>
                <textarea
                  id="descripcion"
                  rows="4"
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black"
                  placeholder="Ej: Se reemplazó la luminaria quemada. El reclamo queda resuelto."
                ></textarea>
              </div>

              {/* --- ¡NUEVO INPUT DE RESPONSABLES! --- */}
              <div>
                <label htmlFor="responsable" className="block text-sm font-medium text-gray-700 mb-1">
                  Responsables (Opcional)
                </label>
                <input
                  type="text"
                  id="responsable"
                  value={responsableInput}
                  onChange={(e) => setResponsableInput(e.target.value)}
                  onKeyDown={handleResponsableKeyDown} // <-- Llama a la función al presionar tecla
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-black"
                  placeholder="Escriba un nombre y presione 'Enter'..."
                />
              </div>

              {/* --- ¡NUEVA LISTA DE RESPONSABLES! --- */}
              {responsables.length > 0 && (
                <div className="space-y-2 p-3 bg-gray-50 rounded-md border">
                  <h4 className="text-sm font-medium text-gray-700">Responsables añadidos:</h4>
                  <ul className="list-inside list-disc">
                    {responsables.map((resp, index) => (
                      <li key={index} className="flex justify-between items-center text-sm text-gray-600">
                        <span>{resp}</span>
                        <button
                          onClick={() => removeResponsable(index)}
                          className="text-red-500 hover:text-red-700"
                          title="Quitar"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {/* --- FIN DE BLOQUE NUEVO --- */}

              {/* Error */}
              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              {/* Acciones */}
              <div className="flex justify-end gap-4">
                <button
                  onClick={handleCloseModal}
                  disabled={isLoading}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isLoading || !descripcion}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded-md text-sm font-medium hover:bg-blue-800 disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Guardar Actividad
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}