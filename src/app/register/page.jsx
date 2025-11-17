// Usamos "use client" porque es un componente interactivo
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link'; // Para el enlace de "Volver"
import Image from 'next/image';

export default function RegisterPage() {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [areaId, setAreaId] = useState('');
  const [rolSolicitado, setRolSolicitado] = useState(''); // Estado para el rol solicitado
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();

  const [areas, setAreas] = useState([]);
  const [isLoadingAreas, setIsLoadingAreas] = useState(false);

    useEffect(() => {
    // Carga las áreas cuando el componente se monta
    const fetchAreas = async () => {
      setIsLoadingAreas(true);
      try {
        const res = await fetch('/api/areas');
        const data = await res.json();
        // Filtramos "Sin Área" para que no sea seleccionable en el registro
        setAreas(data.filter(area => area.nombre !== 'Sin Área'));
      } catch (err) {
        setError('No se pudieron cargar las áreas. Recargue la página.');
      }
      setIsLoadingAreas(false);
    };
    fetchAreas();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validaciones
    if (
      !nombre ||
      !apellido ||
      !email ||
      !rolSolicitado ||
      !password ||
      !confirmPassword
    ) {
      setError('Por favor, completa todos los campos obligatorios.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (rolSolicitado === 'EXTERNO' && !areaId) {
      setError('Si te registras como Externo, debes seleccionar un área.');
      return;
    }

    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre,
          apellido,
          email,
          telefono,
          rolSolicitado,
          areaId: rolSolicitado === 'EXTERNO' ? areaId : null,
          password,
        }),
      });

      if (res.ok) {
        setSuccess('¡Registro exitoso! Tu cuenta está pendiente de aprobación.');
        // Limpiar formulario
        setNombre('');
        setApellido('');
        setEmail('');
        setTelefono('');
        setRolSolicitado('');
        setPassword('');
        setConfirmPassword('');
        setTimeout(() => {
          router.push('/login'); // Redirigir al login
        }, 3000);
      } else {
        const errorMessage = await res.text(); // Usar .text() para leer el mensaje de error directamente
        setError(errorMessage || 'Error al registrar. Intenta de nuevo.');
      }
    } catch (error) {
      console.error(error);
      setError('Error de conexión con el servidor.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-blue-50">
      {/* 🔵 Logo más grande */}
                  <div className="flex items-center">
                    <Image
                      src="/muni-header.webp"
                      alt="Logo Municipalidad Villa Mercedes"
                      width={500  }     // ← Aumentado
                      height={300}     // ← Aumentadoz
                      className="object-contain mb-12 mt-12"
                      priority
                    />
                  </div>

      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-lg mx-auto mb-12">
        <Link href="/" className="flex items-center text-blue-600 hover:underline mb-6">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 mr-2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Volver
        </Link>

        <h2 className="text-xl font-semibold mb-2 text-gray-800">
          Crear Cuenta
        </h2>
        <p className="text-gray-600 mb-6">
          Complete el formulario para registrarse en el sistema
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Mensajes de Éxito o Error */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded text-sm">
              {success}
            </div>
          )}

          {/* Nombre y Apellido */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="nombre" className="block text-sm font-medium text-gray-700">
                Nombre *
              </label>
              <input
                type="text"
                id="nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
                placeholder="Juan"
                required
              />
            </div>
            <div>
              <label htmlFor="apellido" className="block text-sm font-medium text-gray-700">
                Apellido *
              </label>
              <input
                type="text"
                id="apellido"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
                placeholder="Pérez"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email *
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
              placeholder="usuario@ejemplo.com"
              required
            />
          </div>

          {/* Teléfono */}
          <div>
            <label htmlFor="telefono" className="block text-sm font-medium text-gray-700">
              Teléfono
            </label>
            <input
              type="tel"
              id="telefono"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
              placeholder="266-1234567"
            />
          </div>

          {/* Rol Solicitado */}
          <div>
            <label htmlFor="rolSolicitado" className="block text-sm font-medium text-gray-700">
              Rol Solicitado *
            </label>
            <select
              id="rolSolicitado"
              value={rolSolicitado}
              onChange={(e) => setRolSolicitado(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
              required
            >
              <option value="">Seleccione un rol...</option>
              <option value="EXTERNO">Externo</option>
              <option value="MODERADOR">Moderador</option>
            </select>
            <p className="mt-2 text-sm text-gray-500">
              Tu cuenta será revisada por un moderador
            </p>
          </div>

            {/* --- NUEVO: Campo Condicional de Área --- */}
        {rolSolicitado === 'EXTERNO' && (
          <div>
            <label htmlFor="area" className="block text-sm font-medium text-gray-700">
              Área Municipal *
            </label>
            <select
              id="area"
              value={areaId}
              onChange={(e) => setAreaId(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
              required
              disabled={isLoadingAreas} // Deshabilitado mientras carga
            >
              <option value="">
                {isLoadingAreas ? 'Cargando áreas...' : 'Seleccione un área...'}
              </option>
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.nombre}
                </option>
              ))}
            </select>
          </div>
        )}
          {/* Contraseña */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Contraseña *
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
              placeholder="********"
              required
            />
            <p className="mt-2 text-sm text-gray-500">Mínimo 6 caracteres</p>
          </div>

          {/* Confirmar Contraseña */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
              Confirmar Contraseña *
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
              placeholder="********"
              required
            />
          </div>

          {/* Botón de Registro */}
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Registrarse
          </button>
        </form>

        {/* Enlace de "Ya tienes cuenta?" */}
        <p className="mt-6 text-center text-sm text-gray-600">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="font-medium text-blue-600 hover:underline">
            Inicia sesión aquí
          </Link>
        </p>
      </div>
    </div>
  );
}