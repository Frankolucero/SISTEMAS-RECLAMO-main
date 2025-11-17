import {
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  FilePlus,
  BarChart3,
  List,
} from 'lucide-react';
import Link from 'next/link';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { getDashboardData } from '@/lib/data'; // <-- 1. IMPORTAMOS NUESTRA FUNCIÓN
import AccionesRapidas from './AccionesRapidas'; // <-- AÑADIR
import MiResumen from './MiResumen';
import ViewClaimModal from './listado-reclamos/ViewClaimModal';

// --- Funciones de ayuda para los estilos (igual que antes) ---
const getStatusClass = (status) => {
  switch (status) {
    case 'EN_PROCESO': return 'bg-purple-100 text-purple-700'; // Ajustado al ENUM
    case 'ASIGNADO': return 'bg-blue-100 text-blue-700';   // Ajustado al ENUM
    case 'PENDIENTE': return 'bg-yellow-100 text-yellow-700';// Ajustado al ENUM
    case 'RESUELTO': return 'bg-green-100 text-green-700';  // Ajustado al ENUM
    default: return 'bg-gray-100 text-gray-700';
  }
};

const getCategoryClass = (categoria) => {
  switch (categoria) {
    case 'Luminarias': return 'bg-yellow-100 text-yellow-700';
    case 'Basura': return 'bg-green-100 text-green-700';
    case 'Cloacas': return 'bg-blue-100 text-blue-700';
    case 'Alumbrado': return 'bg-orange-100 text-orange-700';
    case 'Seguridad': return 'bg-red-100 text-red-700';
    case 'Tránsito': return 'bg-purple-100 text-purple-700';
    case 'Animales': return 'bg-pink-100 text-pink-700';
    case 'Limpieza de baldío': return 'bg-lime-100 text-lime-700';
    case 'Espacios públicos': return 'bg-teal-100 text-teal-700';
    default: return 'bg-gray-100 text-gray-700';
  }
};

const getUrgencyClass = (urgency) => {
  switch (urgency) {
    case 'Alta': return 'bg-red-100 text-red-700';
    case 'Urgente': return 'bg-red-700 text-white';
    case 'Media': return 'bg-yellow-100 text-yellow-700';
    case 'Baja': return 'bg-gray-100 text-gray-700'; // Añadido
    default: return 'bg-gray-100 text-gray-700';
  }
};
// --- Fin de funciones de ayuda ---


export default async function DashboardPage() {
  // Obtenemos la sesión en el Servidor
  const session = await getServerSession(authOptions);
  const userName = session?.user?.nombreCompleto || 'Usuario';
  const userRole = session?.user?.rol; // <-- AÑADE ESTO

  // --- 2. OBTENEMOS LOS DATOS REALES ---
  const { stats, reclamosRecientes } = await getDashboardData(session);
  
  // 3. Preparamos los datos de las tarjetas
  const statsCards = [
    { title: 'Total Reclamos', value: stats.total, icon: FileText, color: 'text-blue-500' },
    { title: 'Pendientes', value: stats.pendientes, icon: AlertTriangle, color: 'text-yellow-500' },
    { title: 'En Proceso', value: stats.enProceso, icon: Clock, color: 'text-purple-500' },
    { title: 'Resueltos', value: stats.resueltos, icon: CheckCircle, color: 'text-green-500' },
  ];
  // --- FIN DE LA OBTENCIÓN DE DATOS ---

return (
    <div className="space-y-8">
      {/* Saludo */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Bienvenido, {userName}</h1>
        <p className="text-gray-600">Panel de administración del sistema de reclamos vecinales</p>
      </div>

      {/* Tarjetas de Estadísticas (Igual que antes) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((card) => (
          <div key={card.title} className="bg-white p-6 rounded-lg shadow flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{card.title}</p>
              <p className="text-3xl font-bold text-gray-800">{card.value}</p>
            </div>
            <div className={`p-3 rounded-lg ${card.color.replace('text-', 'bg-').replace('500', '100')}`}>
              <card.icon className={`h-6 w-6 ${card.color}`} />
            </div>
          </div>
        ))}
      </div>

      {/* --- Reclamos Recientes (¡ESTE ES EL CÓDIGO CORRECTO!) --- */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Reclamos Recientes</h2>
        <div className="space-y-4">
          
          {/* Usa la variable correcta: reclamosRecientes */}
          {reclamosRecientes.length === 0 ? (
            <p className="text-sm text-gray-500">No hay reclamos recientes en tu vista.</p>
          ) : (
            // Mapea sobre 'reclamosRecientes', no 'activity'
            reclamosRecientes.map((reclamo) => (
              <div key={reclamo.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-xs font-medium text-gray-500">{reclamo.numero}</span>
                    {/* Etiquetas */}
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getStatusClass(reclamo.estado)}`}>
                        {reclamo.estado.replace('_', ' ')} 
                      </span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getUrgencyClass(reclamo.urgencia)}`}>
                        {reclamo.urgencia}
                      </span>
                      {/* Mostramos la categoría */}
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getCategoryClass(reclamo.categoria)}`}>
                        {reclamo.categoria}
                      </span>
                    </div>
                  </div>
                  <ViewClaimModal claimId={reclamo.id} />
                </div>
                <p className="text-sm text-gray-700 mt-2">{reclamo.descripcion}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {reclamo.barrio} - {new Date(reclamo.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Panel Lateral Dinámico (Ahora va al final) */}
      {userRole === 'MODERADOR' ? (
        <AccionesRapidas stats={stats} />
      ) : (
        <div></div>
      )}

    </div>
  );
}