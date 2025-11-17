// src/app/dashboard/crear-reclamo/page.jsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileWarning, CheckCircle } from 'lucide-react';

// Opciones para los <select>
// Deben coincidir con lo que espera la API y/o el Enum de Prisma
const categorias = [
  'Luminarias',
  'Baches',
  'Maleza',
  'Basura',
  'Señalización'
];
const urgencias = ['Baja', 'Media', 'Alta', 'Urgente']; // Coincide con el Enum de Prisma

export default function CrearReclamoPage() {
  const router = useRouter();
  
  // Estados para cada campo del formulario
  const [descripcion, setDescripcion] = useState('');
  const [calle, setCalle] = useState('');
  const [altura, setAltura] = useState('');
  const [entre, setEntre] = useState('');
  const [calle2, setCalle2] = useState('');
  const [barrio, setBarrio] = useState('');
  const [categoria, setCategoria] = useState('');
  const [urgencia, setUrgencia] = useState('');

  // Estados para mensajes y carga
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    // Validación
    if (!descripcion || !calle || !altura || !barrio || !categoria || !urgencia) {
      setError('Por favor, completa todos los campos obligatorios.');
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/claims', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          descripcion,
          calle,
          altura,
          entre,
          calle2,
          barrio,
          categoria,
          urgencia,
        }),
      });

      if (res.ok) {
        const newClaim = await res.json();
        setSuccess(`¡Reclamo creado con éxito! Número: ${newClaim.numero}`);
        // Limpiar formulario
        setDescripcion('');
        setCalle('');
        setAltura('');
        setEntre('');
        setCalle2('');
        setBarrio('');
        setCategoria('');
        setUrgencia('');
        
        // Redirigir a la lista de reclamos después de 2 segundos
        setTimeout(() => {
          router.push('/dashboard/listado-reclamos');
        }, 2000);

        } else {
        const errorText = await res.text(); // <-- Leemos el error como texto
        setError(errorText || 'Error al crear el reclamo.'); // Mostramos el texto
    }
    } catch (err) {
      setError('Error de conexión con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Contenedor principal del formulario
    <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-4xl mx-auto">
      <h1 className="text-xl font-bold text-gray-800 mb-6 border-b pb-4">
        REGISTRO DE RECLAMO
      </h1>

      {/* Mensajes de Error o Éxito */}
      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg">
          <FileWarning className="h-5 w-5" />
          <span className="text-sm">{error}</span>
        </div>
      )}
      {success && (
        <div className="mb-4 flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg">
          <CheckCircle className="h-5 w-5" />
          <span className="text-sm">{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Descripción */}
        <div>
          <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 mb-1">
            Descripción *
          </label>
          <textarea
            id="descripcion"
            rows="3"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black bg-gray-50"
            placeholder="Descripción del reclamo..."
          ></textarea>
        </div>

        {/* Fila de Calle, Altura y Categoría */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="calle" className="block text-sm font-medium text-gray-700 mb-1">
              Calle *
            </label>
            <input
              type="text"
              id="calle"
              value={calle}
              onChange={(e) => setCalle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black"
              placeholder="Ej: San Martín"
            />
          </div>
          <div>
            <label htmlFor="altura" className="block text-sm font-medium text-gray-700 mb-1">
              Altura *
            </label>
            <input
              type="text" // Usamos text para N° o "S/N"
              id="altura"
              value={altura}
              onChange={(e) => setAltura(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black"
              placeholder="Nº"
            />
          </div>
          <div>
            <label htmlFor="categoria" className="block text-sm font-medium text-gray-700 mb-1">
              Categoría *
            </label>
            <select
              id="categoria"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black bg-white"
            >
              <option value="">Seleccione...</option>
              {categorias.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Fila de Calles 'Entre' */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="calle1" className="block text-sm font-medium text-gray-700 mb-1">
              Entre
            </label>
            <label htmlFor="calle1" className="block text-sm font-medium text-gray-700 mb-1">
              Calle 1 (Opcional)
            </label>
            <input
              type="text"
              id="calle1"
              value={entre}
              onChange={(e) => setEntre(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black bg-gray-50"
              placeholder="Ej: Necochea"
            />
          </div>
          <div> 
            <label htmlFor="calle2" className="block text-sm mt-6 font-medium text-gray-700 mb-1">
              Calle 2 (Opcional)
            </label>
            <input
              type="text"
              id="calle2"
              value={calle2}
              onChange={(e) => setCalle2(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black bg-gray-50"
              placeholder="Ej: San Juan"
            />
          </div>
        </div>

        {/* Barrio y Nivel de Urgencia */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="barrio" className="block text-sm font-medium text-gray-700 mb-1">
              Barrio *
            </label>
            <input
              type="text"
              id="barrio"
              value={barrio}
              onChange={(e) => setBarrio(e.target.value)}
              className="w-full px-3 py-2 border uppercase border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black"
              placeholder="Ej: Barrio Sur"
            />
          </div>
          <div>
            <label htmlFor="urgencia" className="block text-sm font-medium text-gray-700 mb-1">
              Nivel de Urgencia *
            </label>
            <select
              id="urgencia"
              value={urgencia}
              onChange={(e) => setUrgencia(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black bg-white"
            >
              <option value="">Seleccione...</option>
              {urgencias.map((urg) => (
                <option key={urg} value={urg}>{urg}</option>
              ))}
            </select>
          </div>
        </div>

        {/* IDs (Informativo, como en tu imagen) */}
        <div className="pt-4 border-t">
          <p className="text-sm text-gray-500">
            • ID: Auto-generado
          </p>
          <p className="text-sm text-gray-500">
            • Número de Seguimiento: Auto-generado
          </p>
        </div>

        {/* Botones de Acción */}
        <div className="flex justify-end gap-4 pt-4">
          <button
            type="button"
            onClick={() => router.back()} // Vuelve a la página anterior
            className="px-6 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
            disabled={isLoading}
          >
            CANCELAR
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? 'CREANDO...' : 'CREAR RECLAMO'}
          </button>
        </div>
      </form>
    </div>
  );
}