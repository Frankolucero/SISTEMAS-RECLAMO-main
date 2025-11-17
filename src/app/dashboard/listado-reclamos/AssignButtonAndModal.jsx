  'use client';

  import { useState, useEffect } from 'react';
  import { useRouter } from 'next/navigation';
  import { Users, X, Loader2, UserCheck } from 'lucide-react';

  // --- PASO 1: Define el "puente" entre Categoría y Área ---
  // "Categoría de Reclamo": "Nombre del Área de Usuario"
  const CATEGORY_TO_AREA_MAP = {
    'Luminarias': 'Luminarias',
    'Maleza': 'Espacios Verdes',
    'Baches': 'Obras Públicas',
    'Señalización': 'Señalización',
    'Basura': 'Servicios Públicos',
    // 'Otros' no se mapea a propósito
  };

  export default function AssignButtonAndModal({ claim }) {
    const [isOpen, setIsOpen] = useState(false);
    const [users, setUsers] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingUsers, setIsLoadingUsers] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    // --- PASO 2: Modifica la función fetchUsers ---
    const fetchUsers = async () => {
      setIsLoadingUsers(true);
      setError(''); // Limpia errores anteriores
      setUsers([]); // Limpia usuarios anteriores

      try {
        // 1. Mira la categoría del reclamo actual (ej: "Luminarias")
        // 2. Busca en el MAPA el área correspondiente (ej: "Luminarias")
        const requiredArea = CATEGORY_TO_AREA_MAP[claim.categoria];

        // 3. Construye la URL de la API
        let apiUrl = '/api/users?rol=EXTERNO';
        
        if (requiredArea) {
          // 4. Si encontró un área, la añade al filtro
          // (ej: /api/users?rol=EXTERNO&area=Luminarias)
          apiUrl += `&area=${encodeURIComponent(requiredArea)}`;
        }
        // 5. Si la categoría es "Otros", requiredArea será undefined,
        //    no se añade filtro, y la API trae a TODOS los Externos.

        const res = await fetch(apiUrl); // <-- Llama a la API (ahora con el filtro)
        if (!res.ok) throw new Error('No se pudieron cargar los usuarios');
        
        const data = await res.json();
        setUsers(data);
        
        // Mensaje de ayuda si no se encuentran usuarios
        if (data.length === 0 && requiredArea) {
          setError(`No se encontraron usuarios en el área: ${requiredArea}`);
        } else if (data.length === 0 && !requiredArea) {
          setError(`No se encontraron usuarios externos (para cat: ${claim.categoria})`);
        }
        
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoadingUsers(false);
      }
    };

    // 2. Abrir el modal
    const handleOpenModal = () => {
      setIsOpen(true);
      fetchUsers(); // Cargar usuarios (ahora con la lógica de filtro)
    };

    // 3. Cerrar el modal
    const handleCloseModal = () => {
      setIsOpen(false);
      setSelectedUserId('');
      setError('');
    };

    // 4. Manejar la asignación (Esta función ya estaba bien)
    const handleAssign = async () => {
      if (!selectedUserId) {
        setError('Debes seleccionar un usuario');
        return;
      }
      
      setIsLoading(true);
      setError('');

      try {
        const res = await fetch(`/api/claims/${claim.id}/assign`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: selectedUserId }),
        });

        if (!res.ok) {
          throw new Error('Falló la asignación');
        }

        // ¡Éxito!
        handleCloseModal(); // Cierra el modal
        router.refresh(); // Refresca los datos de la página

      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    // --- EL RESTO DEL JSX ES IDÉNTICO ---
    return (
      <>
        {/* --- El Botón "Asignar" --- */}
        <button
          onClick={handleOpenModal}
          className="flex items-center gap-2 bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 "
        >
          <Users className="h-4 w-4" />
          Asignar
        </button>

        {/* --- El Modal (si está abierto) --- */}
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center 
     bg-gray-900/35 backdrop-blur-sm p-4" onClick={handleCloseModal} >
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg"onClick={(e) => e.stopPropagation()} >
              
              {/* Encabezado del Modal */}
              <div className="flex justify-between items-center mb-4 border-b pb-3">
                <h2 className="text-lg font-semibold text-gray-800">
                  Asignar Reclamo: {claim.numero}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Info del Reclamo */}
              <div className="mb-4">
                <p className="text-sm text-gray-700"><strong>Categoría:</strong> {claim.categoria}</p>
                <p className="text-sm text-gray-700"><strong>Ubicación:</strong> {`${claim.calle} ${claim.altura}, ${claim.barrio}`}</p>
                <p className="text-sm text-gray-700 mt-2"><strong>Descripción:</strong> {claim.descripcion}</p>
              </div>

              {/* Selector de Usuario */}
              <div className="mb-4">
                <label htmlFor="userSelect" className="block text-sm font-medium text-gray-700 mb-2">
                  Seleccionar Usuario Externo
                </label>
                {isLoadingUsers ? (
                  <div className="flex items-center justify-center h-24">
                    <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
                  </div>
                ) : (
                  <select
                    id="userSelect"
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black"
                  >
                    <option value="">Seleccione un usuario...</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.nombre} {user.apellido} ({user.area?.nombre || 'Sin Área'})
                      </option>
                    ))}
                    {/* Si no hay usuarios y no está cargando */}
                    {users.length === 0 && !isLoadingUsers && (
                      <option value="" disabled>No hay usuarios en esta área</option>
                    )}
                  </select>
                )}
              </div>

              {/* Error */}
              {error && (
                <p className="text-sm text-red-600 mb-4">{error}</p>
              )}

              {/* Acciones del Modal */}
              <div className="flex justify-end gap-4">
                <button
                  onClick={handleCloseModal}
                  disabled={isLoading}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAssign}
                  disabled={isLoading || isLoadingUsers || !selectedUserId}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded-md text-sm font-medium hover:bg-blue-800 disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserCheck className="h-4 w-4" />
                  )}
                  Confirmar Asignación
                </button>
              </div>

            </div>
          </div>
        )}
      </>
    );
  }