import Link from 'next/link';
import { FilePlus, AlertTriangle, BarChart3 } from 'lucide-react';

export default function AccionesRapidas({ stats }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow h-fit">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Acciones Rápidas</h2>
      
      {/* Grid para ponerlos uno al lado del otro */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Acción 1: Crear Reclamo */}
        <Link href="/dashboard/crear-reclamo" className="block p-4 rounded-lg bg-blue-50 hover:bg-blue-100">
          <div className="flex items-center">
            <FilePlus className="h-6 w-6 text-blue-600" />
            <div className="ml-3">
              <p className="text-sm font-semibold text-blue-800">Crear Reclamo</p>
              <p className="text-xs text-blue-700">Registrar nuevo reclamo</p>
            </div>
          </div>
        </Link>

        {/* Acción 2: Ver Pendientes */}
        <Link href="/dashboard/listado-reclamos?estado=PENDIENTE" className="block p-4 rounded-lg bg-purple-50 hover:bg-purple-100">
          <div className="flex items-center">
            <AlertTriangle className="h-6 w-6 text-purple-600" />
            <div className="ml-3">
              <p className="text-sm font-semibold text-purple-800">Ver Pendientes</p>
              <p className="text-xs text-purple-700">{stats.pendientes} sin asignar</p>
            </div>
          </div>
        </Link>
        
        {/* Acción 3: Estadísticas */}
        <Link href="/dashboard/estadisticas" className="block p-4 rounded-lg bg-green-50 hover:bg-green-100">
          <div className="flex items-center">
            <BarChart3 className="h-6 w-6 text-green-600" />
            <div className="ml-3">
              <p className="text-sm font-semibold text-green-800">Estadísticas</p>
              <p className="text-xs text-green-700">Ver informes</p>
            </div>
          </div>
        </Link>

      </div>
    </div>
  );
}