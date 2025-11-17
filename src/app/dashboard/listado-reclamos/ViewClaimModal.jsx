'use client';

import { useState } from 'react';
import { Eye, X, Loader2, FileText, Activity, MessageSquare } from 'lucide-react';

// Función de ayuda para los estilos del estado
const getStatusClass = (status) => {
  switch (status) {
    case 'EN_PROCESO': return 'bg-purple-100 text-purple-700';
    case 'ASIGNADO': return 'bg-blue-100 text-blue-700';
    case 'PENDIENTE': return 'bg-yellow-100 text-yellow-700';
    case 'RESUELTO': return 'bg-green-100 text-green-700';
    case 'CERRADO': return 'bg-gray-100 text-gray-700';
    default: return 'bg-gray-100 text-gray-700';
  }
};

export default function ViewClaimModal({ claimId }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] =useState(false);
  const [error, setError] = useState('');
  const [fullClaim, setFullClaim] = useState(null); // Para guardar los detalles

  const fetchClaimDetails = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const res = await fetch(`/api/claims/${claimId}`);
      if (!res.ok) {
        throw new Error('No se pudieron cargar los detalles del reclamo');
      }
      const data = await res.json();
      setFullClaim(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenModal = () => {
    setIsOpen(true);
    fetchClaimDetails(); // Llama a la API al abrir
  };

  const handleCloseModal = () => {
    setIsOpen(false);
    setFullClaim(null); // Limpia los datos al cerrar
    setError('');
  };

  return (
    <>
      {/* --- El Botón (Ojo) --- */}
      <button
  onClick={handleOpenModal}
  className="
    w-10 h-10
    flex items-center justify-center
    rounded-md
    border border-gray-300
    bg-white
    text-gray-600
    hover:bg-gray-50
    transition
      
  "
  title="Ver Información"
>
  <Eye className="h-5 w-5" />
</button>

      {/* --- El Modal --- */}
      {isOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center 
       bg-gray-900/35 backdrop-blur-sm p-4" onClick={handleCloseModal} >
    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col"onClick={(e) => e.stopPropagation()} >

            {/* Encabezado del Modal */}
            <div className="flex justify-between items-center mb-4 border-b pb-3">
              <h2 className="text-lg font-semibold text-gray-800">
                Detalle del Reclamo
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Contenido del Modal (con scroll) */}
            <div className="flex-1 overflow-y-auto pr-2 space-y-6">
              {isLoading && (
                <div className="flex justify-center items-center h-48">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                </div>
              )}

              {error && (
                <p className="text-center text-red-600">{error}</p>
              )}

              {/* Contenido Principal (cuando 'fullClaim' está cargado) */}
              {fullClaim && (
                <>
                  {/* --- 1. Sección de Detalles --- */}
                  <section>
                    <h3 className="text-base font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-blue-600" />
                      Datos del Reclamo
                    </h3>
                    
                    {/* Fila de Datos 1 */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500">N° Seguimiento</p>
                        <p className="font-semibold text-gray-800">{fullClaim.numero}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Categoría</p>
                        <p className="text-gray-800">{fullClaim.categoria}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Estado Actual</p>
                        <span className={`text-sm font-semibold px-3 py-1 rounded-full ${getStatusClass(fullClaim.estado)}`}>
                          {fullClaim.estado.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    
                    {/* Fila de Datos 2 */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Fecha de Creación</p>
                        <p className="text-sm text-gray-800">{new Date(fullClaim.createdAt).toLocaleString('es-AR')}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Área Asignada</p>
                        <p className="text-sm font-semibold text-gray-800">
                          {fullClaim.asignadoA?.area?.nombre || 'Pendiente'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Creado por</p>
                        <p className="text-sm text-gray-800">
                          {fullClaim.createdBy ? `${fullClaim.createdBy.nombre} ${fullClaim.createdBy.apellido}` : 'Sistema'}
                        </p>
                      </div>
                    </div>

                    {/* Fila de Datos 3: Ubicación y Descripción */}
                    <div>
                      <p className="text-sm font-medium text-gray-500">Ubicación</p>
                      <p className="text-sm text-gray-800">{`${fullClaim.calle} ${fullClaim.altura}, ${fullClaim.barrio}`}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500 mt-2">Descripción</p>
                      <p className="text-sm text-gray-800 bg-gray-50 p-3 rounded-md">{fullClaim.descripcion}</p>
                    </div>
                  </section>

                  {/* --- 2. Sección de Actividades Realizadas (¡Tu historial!) --- */}
                  <section>
                    <h3 className="text-base font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <Activity className="h-5 w-5 text-purple-600" />
                      Actividades Realizadas
                    </h3>
                    <div className="space-y-3 border p-3 rounded-md bg-gray-50">
                      {fullClaim.activityLogs.length === 0 ? (
                        <p className="text-sm text-gray-500">No hay actividades registradas.</p>
                      ) : (
                        fullClaim.activityLogs.map((log) => (
                          <div key={log.id} className="pb-2 border-b last:border-b-0">
                            <p className="text-xs text-gray-500">{new Date(log.createdAt).toLocaleString('es-AR')}</p>
                            <p className="text-sm text-gray-700">
                              <span className="font-semibold">{log.user.nombre} {log.user.apellido}</span>
                              {` cambió el estado de ${log.estadoAnterior} a `}
                              <span className="font-semibold">{log.estadoNuevo.replace('_', ' ')}</span>.
                            </p>
                            <p className="text-sm text-gray-600 italic mt-1">"{log.texto}"</p>

                            {/* --- ¡AÑADE ESTE BLOQUE! --- */}
                            {log.responsables && log.responsables.length > 0 && (
                              <div className="mt-2 pl-4">
                                <p className="text-xs font-semibold text-gray-700">Personal a cargo:</p>
                                <ul className="list-disc list-inside">
                                  {log.responsables.map((resp, index) => (
                                    <li key={index} className="text-xs text-gray-600">{resp}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {/* --- FIN DEL BLOQUE AÑADIDO --- */}
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                  
                  {/* --- 3. Sección de Comentarios (Feedback) --- */}
                  <section>
                    <h3 className="text-base font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <MessageSquare className="h-5 w-5 text-green-600" />
                      Comentarios (Feedback)
                    </h3>
                    <div className="space-y-3 border p-3 rounded-md bg-gray-50">
                      {fullClaim.comentarios.length === 0 ? (
                        <p className="text-sm text-gray-500">No hay comentarios de feedback.</p>
                      ) : (
                        fullClaim.comentarios.map((comment) => (
                          <div key={comment.id} className="pb-2 border-b last:border-b-0">
                            <p className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleString('es-AR')}</p>
                            <p className="text-sm text-gray-700 italic">"{comment.texto}"</p>
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                </>
              )}
            </div>

          </div>
        </div>
      )}
    </>
  );
}