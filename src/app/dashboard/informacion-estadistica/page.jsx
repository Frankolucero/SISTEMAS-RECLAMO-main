'use client';

import { useState, useEffect, useRef } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
  BarChart, Bar
} from 'recharts';
import { FileText, Clock, CheckCircle, AlertTriangle, Loader2, Download } from 'lucide-react';





const currentYear = new Date().getFullYear();
const years = Array.from(new Array(5), (_, i) => currentYear - i);
const months = [
  { value: 1, label: 'Enero' }, { value: 2, label: 'Febrero' }, { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' }, { value: 5, label: 'Mayo' }, { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' }, { value: 8, label: 'Agosto' }, { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' }, { value: 11, label: 'Noviembre' }, { value: 12, label: 'Diciembre' },
];
const categorias = ['Luminarias', 'Baches', 'Maleza', 'Basura', 'Señalización', 'Otros'];
const COLORS = ['#FF8042', '#0088FE', '#00C49F', '#FFBB28', '#AF19FF', '#FF196C'];

export default function EstadisticasPage() {
  const [periodo, setPeriodo] = useState('anual');
  const [categoria, setCategoria] = useState('');
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
    // Refs de los gráficos
 const evolucionChartRef = useRef(null);
    const barriosChartRef = useRef(null);
    const categoriasChartRef = useRef(null);
    const estadosChartRef = useRef(null);






  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError('');

      const params = new URLSearchParams();
      params.append('periodType', periodo);
      params.append('year', year);
      if (periodo === 'mensual') params.append('month', month);
      if (categoria) params.append('category', categoria);

      try {
        const res = await fetch(`/api/stats?${params.toString()}`);
        if (!res.ok) throw new Error('No se pudieron cargar los datos');
        const apiData = await res.json();
        setData(apiData);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [periodo, categoria, year, month]);

   async function handleDownloadPDF() {
  setIsDownloading(true);

  try {
    // Simulación de carga (opcional)
    await new Promise(res => setTimeout(res, 600));

    const link = document.createElement("a");
    link.href = "/reclamosresumen.pdf"; // archivo en /public
    link.download = "Reporte_Estadistico.pdf";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

  } catch (error) {
    console.error("Error al descargar PDF:", error);
    alert("No se pudo descargar el PDF.");
  } finally {
    setIsDownloading(false);
  }
}

  return (
    <div className="space-y-6">
      {/* --- Filtros --- */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Filtros de Información</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPeriodo('mensual')}
              className={`px-4 py-2 rounded-md text-sm font-medium ${periodo === 'mensual' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Mensual
            </button>
            <button
              onClick={() => setPeriodo('anual')}
              className={`px-4 py-2 rounded-md text-sm font-medium ${periodo === 'anual' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Anual
            </button>

            <button onClick={handleDownloadPDF}
              disabled={isLoading || isDownloading}
              className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-md text-sm font-medium hover:bg-gray-700 disabled:opacity-50"
            >
              {isDownloading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              {isDownloading ? 'Generando...' : 'Descargar Reporte PDF'}
            </button>
          </div>

          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-black bg-white"
          >
            <option value="">Todas las categorías</option>
            {categorias.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-black bg-white"
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          {periodo === 'mensual' && (
            <select
              value={month}
              onChange={(e) => setMonth(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-black bg-white"
            >
              {months.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* --- Contenido --- */}
      {isLoading ? (
        <div className="flex justify-center items-center h-64 bg-white rounded-lg shadow">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
        </div>
      ) : error ? (
        <div className="flex justify-center items-center h-64 bg-red-100 rounded-lg shadow">
          <p className="text-red-700">{error}</p>
        </div>
      ) : data && (
        <>
          {/* --- Tarjetas --- */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatsCard title="Total Reclamos" value={data.summary.total} icon={FileText} color="text-blue-500" />
            <StatsCard title="Pendientes" value={data.summary.pendientes} icon={AlertTriangle} color="text-yellow-500" />
            <StatsCard title="En Proceso" value={data.summary.enProceso} icon={Clock} color="text-purple-500" />
            <StatsCard title="Resueltos" value={data.summary.resueltos} icon={CheckCircle} color="text-green-500" />
          </div>

          {/* --- Evolución --- */}
          <div ref={evolucionChartRef} className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Evolución de Reclamos</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.evolucion}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Total" stroke="#8884d8" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* --- Barrios y Categorías --- */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div ref={barriosChartRef} className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Barrios más Afectados (Top 5)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={data.barrios} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
                    {data.barrios.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div ref={categoriasChartRef} className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Categorías más Frecuentes</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data.categorias} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="Cantidad" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* --- Estados --- */}
          <div ref={estadosChartRef} className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Reclamos por Estado</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.summary.estadosData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="Cantidad" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, color }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow flex items-center justify-between border">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-3xl font-bold text-gray-800">{value}</p>
      </div>
      <div className={`p-3 rounded-lg ${color.replace('text-', 'bg-').replace('500', '100')}`}>
        <Icon className={`h-6 w-6 ${color}`} />
      </div>
    </div>
  );
}
