'use client'; // <-- Es un componente de cliente

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Send, Loader2, CheckCircle } from 'lucide-react';

export default function CommentForm({ claimId }) {
  const router = useRouter();
  const [texto, setTexto] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    if (!texto) {
      setError('El comentario no puede estar vacío.');
      setIsLoading(false);
      return;
    }

    try {
      // 1. Llamar a la API que creamos
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claimId: claimId,
          texto: texto,
        }),
      });

      if (!res.ok) {
        throw new Error('No se pudo enviar el comentario. Intente de nuevo.');
      }

      // 2. ¡Éxito!
      setSuccess('¡Feedback enviado! Gracias.');
      setTexto(''); // Limpiar el campo
      setIsLoading(false);

      // 3. Refrescar la página para que el comentario aparezca
      // en la lista de "Historial de Actividades"
      router.refresh(); 

    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        rows="3"
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-black"
        placeholder="Escribe tu comentario aquí..."
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        disabled={isLoading || !!success} // Deshabilitado si está cargando o ya se envió
      ></textarea>
      
      <button
        type="submit"
        disabled={isLoading || !texto || !!success}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        {isLoading ? 'Enviando...' : (success ? 'Enviado' : 'Enviar Feedback')}
      </button>

      {/* Mensajes de estado */}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && (
        <p className="flex items-center gap-2 text-sm text-green-600">
          <CheckCircle className="h-4 w-4" />
          {success}
        </p>
      )}
    </form>
  );
}