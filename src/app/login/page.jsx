// Usamos "use client" para manejar el estado y el envío del formulario
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react'; // Importamos 'signIn'
import Image from 'next/image';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Por favor, ingresa tu email y contraseña.');
      return;
    }

    try {
      // Usamos 'signIn' de Next-Auth
      const res = await signIn('credentials', {
        redirect: false, // No redirigimos automáticamente, manejamos la respuesta
        email: email,
        password: password,
      });

      if (res.ok) {
        // ¡Éxito! Redirigimos al Dashboard
        router.push('/dashboard');
      } else {
        // Si hay un error, 'res.error' contendrá el mensaje que pusimos en 'authorize'
        // (Ej: "Contraseña incorrecta", "Tu cuenta está pendiente...")
        setError(res.error || 'Ocurrió un error inesperado.');
      }
    } catch (error) {
      console.error(error);
      setError('Error de conexión con el servidor.');
    }
  };

  // Función para la búsqueda anónima
  const handleAnonymousSearch = () => {
    router.push('/buscar-reclamo'); // <-- Asegúrate de que apunte aquí
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-blue-50">
      <div className="flex items-center mb-12">
                  <Image
                    src="/muni-header.webp"
                    alt="Logo Municipalidad Villa Mercedes"
                    width={600}     // ← Aumentado
                    height={300}     // ← Aumentado
                    className="object-contain"
                    priority
                  />
                </div>

      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md mx-auto">
        <h2 className="text-xl font-semibold mb-2 text-gray-800">
          Iniciar Sesión
        </h2>
        <p className="text-gray-600 mb-6">
          Ingresa tus credenciales para acceder al sistema
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Mensaje de Error */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
              {error}
            </div>
          )}

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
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

          {/* Contraseña */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Contraseña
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
          </div>

          {/* Botón de Ingresar */}
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Ingresar
          </button>

          {/* Botón de Búsqueda Anónima */}
          <button
            type="button"
            onClick={handleAnonymousSearch}
            className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 mt-3"
          >
            Buscar Reclamo (Anónimo)
          </button>
        </form>

        {/* Enlace de "No tienes cuenta?" */}
        <p className="mt-6 text-center text-sm text-gray-600">
          ¿No tienes cuenta?{' '}
          <Link href="/register" className="font-medium text-blue-600 hover:underline">
            Regístrate aquí
          </Link>
        </p>
      </div>
    </div>
  );
}