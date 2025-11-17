import {
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';

export default function MiResumen({ stats }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow h-fit">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Mi Resumen de Tareas
      </h2>
      
      {/* CAMBIO: De 'space-y-4' a 'grid' */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total */}
        <div className="block p-4 rounded-lg bg-blue-50">
          {/* ... (contenido interno) ... */}
          <div className="flex items-center">
            <FileText className="h-6 w-6 text-blue-600" />
            <div className="ml-3">
              <p className="text-sm font-semibold text-blue-800">Total de Reclamos</p>
              <p className="text-xs text-blue-700">{stats.total} (En mi vista)</p>
            </div>
          </div>
        </div>

        {/* Pendientes */}
        <div className="block p-4 rounded-lg bg-yellow-50">
          {/* ... (contenido interno) ... */}
          <div className="flex items-center">
            <AlertTriangle className="h-6 w-6 text-yellow-600" />
            <div className="ml-3">
              <p className="text-sm font-semibold text-yellow-800">Nuevos Pendientes</p>
              <p className="text-xs text-yellow-700">{stats.pendientes} (En mi área)</p>
            </div>
          </div>
        </div>

        {/* En Proceso */}
        <div className="block p-4 rounded-lg bg-purple-50">
          {/* ... (contenido interno) ... */}
          <div className="flex items-center">
            <Clock className="h-6 w-6 text-purple-600" />
            <div className="ml-3">
              <p className="text-sm font-semibold text-purple-800">En Proceso</p>
              <p className="text-xs text-purple-700">{stats.enProceso} (Asignados a mí)</p>
            </div>
          </div>
        </div>
        
        {/* Resueltos */}
        <div className="block p-4 rounded-lg bg-green-50">
          {/* ... (contenido interno) ... */}
          <div className="flex items-center">
            <CheckCircle className="h-6 w-6 text-green-600" />
            <div className="ml-3">
              <p className="text-sm font-semibold text-green-800">Resueltos</p>
              <p className="text-xs text-green-700">{stats.resueltos} (Por mí)</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}