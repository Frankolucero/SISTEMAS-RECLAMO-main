'use client';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useDebouncedCallback } from 'use-debounce';
import { Search } from 'lucide-react';

// Opciones para los select (para mantener la consistencia)
const estados = [
  { value: 'PENDIENTE', label: 'Pendiente' },
  { value: 'ASIGNADO', label: 'Asignado' },
  { value: 'EN_PROCESO', label: 'En Proceso' },
  { value: 'RESUELTO', label: 'Resuelto' },
];

const categorias = [
  'Luminarias',
  'Baches',
  'Maleza',
  'Basura',
  'Señalización',
  'Otros',
];

export default function Filtros() {
  const searchParams = useSearchParams(); // Hook para LEER los parámetros de la URL
  const router = useRouter(); // Hook para NAVEGAR
  const pathname = usePathname(); // Hook para obtener la RUTA actual (ej: /dashboard/listado-reclamos)

  // Función genérica para actualizar la URL
  const handleFilterChange = (key, value) => {
    // 1. Creamos una copia de los parámetros actuales
    const params = new URLSearchParams(searchParams);

    // 2. Seteamos o borramos el parámetro
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key); // Si el valor es "" (ej: "Todos los estados"), lo borramos de la URL
    }

    // 3. Reemplazamos la URL actual sin recargar la página
    router.replace(`${pathname}?${params.toString()}`);
  };

  // 4. Creamos una versión "debounced" de la función para la búsqueda
  // Esto espera 300ms después de que dejas de teclear para ejecutar la búsqueda
  const handleSearchChange = useDebouncedCallback((value) => {
    handleFilterChange('query', value);
  }, 300);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
      
      {/* 1. Campo de Búsqueda */}
      <div className="relative">
        <input
          type="text"
          placeholder="Buscar por número, descripción o barrio..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg pl-10 text-black"
          // Ponemos el valor por defecto que esté en la URL
          defaultValue={searchParams.get('query') || ''}
          // Usamos onChange con el debouncer
          onChange={(e) => handleSearchChange(e.target.value)}
        />
        <Search className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
      </div>

      {/* 2. Selector de Estado */}
      <select
        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-black"
        // El valor seleccionado es el que esté en la URL
        value={searchParams.get('estado') || ''}
        // Al cambiar, actualizamos la URL
        onChange={(e) => handleFilterChange('estado', e.target.value)}
      >
        <option value="">Todos los estados</option>
        {estados.map((estado) => (
          <option key={estado.value} value={estado.value}>
            {estado.label}
          </option>
        ))}
      </select>

      {/* 3. Selector de Categoría */}
      <select
        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-black"
        // El valor seleccionado es el que esté en la URL
        value={searchParams.get('categoria') || ''}
        // Al cambiar, actualizamos la URL
        onChange={(e) => handleFilterChange('categoria', e.target.value)}
      >
        <option value="">Todas las categorías</option>
        {categorias.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
    </div>
  );
}