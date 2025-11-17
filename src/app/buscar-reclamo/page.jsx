// src/app/buscar-reclamo/page.jsx
import { getPublicClaimDetails } from '@/lib/data';
import { Search, FileSearch, MessageSquare, Send, Activity } from 'lucide-react';
import HeaderInvitado from './HeaderInvitado';
import CommentForm from './CommentForm'; // <-- 1. IMPORTAR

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

// --- COMPONENTE DE SERVIDOR PRINCIPAL ---
export default async function BuscarReclamoPage({ searchParams }) {
  // Aplicamos el mismo fix de "await" que en la página de listado
  const params = await searchParams;

  const numero = params.numero;
  const idReclamo = params.idReclamo;
  const categoria = params.categoria;

  // Combinamos los campos para la búsqueda real
  const numeroCompleto = idReclamo ? `VM-2025-${idReclamo.padStart(3, '0')}` : numero; // <-- Añadí un padStart para 001

  let claim = null;
  let error = '';

  if (numeroCompleto) {
    claim = await getPublicClaimDetails(numeroCompleto);
    if (!claim) {
      error = `No se encontró ningún reclamo con el número: ${numeroCompleto}`;
    }
    // Lógica de filtro de categoría (si se encontró el reclamo)
    if (claim && categoria && claim.categoria !== categoria) {
      claim = null; // Oculta si la categoría no coincide
      error = `El reclamo ${numeroCompleto} no pertenece a la categoría seleccionada.`;
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 ">
      {/* --- 2. REEMPLAZA EL HEADER ANTIGUO CON ESTE --- */}
      <HeaderInvitado />

      {/* Contenedor principal */}
      <div className="max-w-4xl mx-auto">
        
        {/* --- Formulario de Búsqueda --- */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h1 className="text-xl font-bold text-gray-800 mb-6">
            VISUALIZACIÓN DE RECLAMOS
          </h1>
          
          {/* Usamos un <form method="GET">. No necesita 'use client' */}
          <form method="GET" className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label htmlFor="numero" className="block text-sm font-medium text-gray-700">
                Número de Seguimiento:
              </label>
              <input
                type="text"
                name="numero"
                id="numero"
                defaultValue={numero}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                placeholder="VM-2025-XXX"
              />
            </div>
            <div>
              <label htmlFor="idReclamo" className="block text-sm font-medium text-gray-700">
                ID reclamo:
              </label>
              <input
                type="text"
                name="idReclamo"
                id="idReclamo"
                defaultValue={idReclamo}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                placeholder="001"
              />
            </div>
            <div>
              <label htmlFor="categoria" className="block text-sm font-medium text-gray-700">
                Categoría:
              </label>
              <select
                name="categoria"
                id="categoria"
                defaultValue={categoria}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black bg-white"
              >
                <option value="">Todas las categorías</option>
                <option value="Luminarias">Luminarias</option>
                <option value="Baches">Baches</option>
                <option value="Maleza">Maleza</option>
                <option value="Basura">Basura</option>
                <option value="Señalización">Señalización</option>
                <option value="Otros">Otros</option>
              </select>
            </div>
            
            <button
              type="submit"
              className="md:col-span-3 w-full md:w-auto flex items-center justify-center gap-2 px-5 py-2 bg-gray-800 text-white rounded-md font-medium hover:bg-gray-700"
            >
              <Search className="h-4 w-4" />
              Buscar
            </button>
          </form>
        </div>

        {/* --- Muestra de Error --- */}
        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 p-4 rounded-lg shadow-lg mt-8">
            <h2 className="font-bold">Error en la Búsqueda</h2>
            <p>{error}</p>
          </div>
        )}

        {/* --- Muestra de Resultados --- */}
        {claim && (
          <div className="bg-white p-6 rounded-lg shadow-lg mt-8 space-y-6">
            <h2 className="text-xl font-bold text-gray-800 border-b pb-3 flex items-center gap-2">
              <FileSearch className="h-6 w-6 text-blue-600" />
              Detalle del Reclamo
            </h2>

            {/* Fila 1: ID, Número y Estado */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">N° Seguimiento</p>
                <p className="text-lg font-semibold text-gray-800">{claim.numero}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Categoría</p>
                <p className="text-lg font-semibold text-gray-800">{claim.categoria}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Estado Actual</p>
                <span className={`text-sm font-semibold px-3 py-1 rounded-full ${getStatusClass(claim.estado)}`}>
                  {claim.estado.replace('_', ' ')}
                </span>
              </div>
            </div>

            {/* Fila 2: Fechas y Área */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Fecha de Creación</p>
                <p className="text-sm text-gray-800">{new Date(claim.createdAt).toLocaleString('es-AR')}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Última Actualización</p>
                <p className="text-sm text-gray-800">{new Date(claim.updatedAt).toLocaleString('es-AR')}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Área Asignada</p>
                <p className="text-sm font-semibold text-gray-800">
                  {claim.asignadoA?.area?.nombre || 'Pendiente de asignación'}
                </p>
              </div>
            </div>

            {/* Fila 3: Ubicación y Descripción */}
            <div>
              <p className="text-sm font-medium text-gray-500">Ubicación</p>
              <p className="text-sm text-gray-800">{`${claim.calle} ${claim.altura}, ${claim.barrio}`}</p>
              {(claim.entre || claim.calle2) && (
                <p className="text-sm text-gray-600">
                  (Entre {claim.entre} y {claim.calle2})
                </p>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Descripción</p>
              <p className="text-sm text-gray-800 bg-gray-50 p-3 rounded-md">{claim.descripcion}</p>
            </div>
            
            {/* --- Fila 4: Historial de Actividades (SIMPLIFICADO) --- */}
            {/* --- Fila 4: Historial de Actividades (¡AHORA COMPLETO!) --- */}
        <div>
          <h3 className="text-base font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Activity className="h-5 w-5 text-purple-600" />
            Historial de Actividades
          </h3>
          <div className="space-y-3 border p-3 rounded-md bg-gray-50 max-h-48 overflow-y-auto">
            {/* 'claim.activityLogs' viene de la función getPublicClaimDetails */}
            {claim.activityLogs.length === 0 ? (
              <p className="text-sm text-gray-500">No hay actividades registradas.</p>
            ) : (
              claim.activityLogs.map((log) => (
                <div key={log.id} className="pb-2 border-b last:border-b-0">
                  <p className="text-xs text-gray-500">{new Date(log.createdAt).toLocaleString('es-AR')}</p>

                  {/* Mostramos el cambio de estado */}
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">{log.user.nombre} {log.user.apellido}</span>
                    {log.estadoAnterior ? (
                      ` cambió el estado de ${log.estadoAnterior} a `
                    ) : (
                      ` creó el reclamo con estado `
                    )}
                    <span className="font-semibold">{log.estadoNuevo.replace('_', ' ')}</span>.
                  </p>

                  {/* Mostramos la descripción (el comentario del log) */}
                  <p className="text-sm text-gray-600 italic mt-1">"{log.texto}"</p>
                </div>
              ))
            )}
          </div>
        </div>

            {/* --- NUEVA SECCIÓN: Comentarios y Feedback --- */}
            <div>
              <p className="text-sm font-medium text-gray-500 mb-2">Comentarios y Feedback de Invitados</p>
              <div className="space-y-3 max-h-48 overflow-y-auto border p-3 rounded-md bg-gray-50">
                {claim.comentarios.length === 0 ? (
                  <p className="text-sm text-gray-500">No hay comentarios de feedback todavía.</p>
                ) : (
                  claim.comentarios.map((comment) => (
                    <div key={comment.id} className="flex gap-2 pb-2 border-b last:border-b-0">
                      <span className="text-xs text-gray-500 w-28 flex-shrink-0">{new Date(comment.createdAt).toLocaleString('es-AR')}</span>
                      <p className="text-sm text-gray-700">
                        <span className="font-semibold">{comment.isAnonimo ? 'Feedback de Invitado:' : 'Comentario:'}</span>
                        {comment.texto}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Fila 5: Feedback (Formulario) */}
        {/* --- Fila 5: Feedback (Condicional) --- */}
            
            {/* Mostramos esto SOLO si el reclamo está Resuelto o Cerrado,
                tal como lo pide el diagrama de caso de uso E5a [cite: 841, 844] */}
            {(claim.estado === 'RESUELTO' || claim.estado === 'CERRADO') && (
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mt-4 border-t pt-4">
                  <MessageSquare className="h-5 w-5 inline-block mr-2" />
                  Dejar un Feedback
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  Este reclamo ha sido finalizado. ¿Quieres añadir un comentario sobre el trabajo realizado?
                </p>
                
                {/* Componente interactivo */}
                <CommentForm claimId={claim.id} />
                
              </div>
            )}
            
            {/* --- Fin de la Fila 5 --- */}
      </div>
        )}

      </div>
    </div>
  );
}