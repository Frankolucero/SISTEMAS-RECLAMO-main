'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileSignature, X, Loader2, Send } from 'lucide-react'; // Usamos un nuevo icono

// Opciones (puedes copiarlas de 'crear-reclamo' si quieres)
const categorias = [
  'Luminarias', 'Baches', 'Maleza', 'Basura', 'Señalización', 'Otros'
];
const urgencias = ['Baja', 'Media', 'Alta', 'Urgente'];

export default function UpdateDataModal({ claim }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // --- Estados del formulario, pre-llenados con los datos del reclamo ---
  const [formData, setFormData] = useState({
    descripcion: claim.descripcion || '',
    calle: claim.calle || '',
    altura: claim.altura || '',
    entre: claim.entre || '',
    calle2: claim.calle2 || '',
    barrio: claim.barrio || '',
    categoria: claim.categoria || '',
    urgencia: claim.urgencia || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleOpenModal = () => setIsOpen(true);
  const handleCloseModal = () => {
    setIsOpen(false);
    setError('');
    // Resetea el formulario a los datos originales por si el usuario
    // hizo cambios y luego le dio "cancelar"
    setFormData({
      descripcion: claim.descripcion || '',
      calle: claim.calle || '',
      altura: claim.altura || '',
      entre: claim.entre || '',
      calle2: claim.calle2 || '',
      barrio: claim.barrio || '',
      categoria: claim.categoria || '',
      urgencia: claim.urgencia || '',
    });
  };

  // --- Manejo de la API ---
  const handleSubmit = async () => {
    // Validación
    if (!formData.descripcion || !formData.calle || !formData.altura || !formData.barrio || !formData.categoria || !formData.urgencia) {
      setError('Todos los campos con * son obligatorios.');
      return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      const res = await fetch(`/api/claims/${claim.id}/update-data`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData), // Enviamos todos los datos del formulario
      });

      if (!res.ok) {
        throw new Error('Error al guardar los cambios');
      }

      handleCloseModal();
      router.refresh(); // Refresca la página para ver los nuevos datos

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* --- El Botón (Editar Datos) --- */}
      <button
        onClick={handleOpenModal}
        className="
          w-10 h-10 flex items-center justify-center rounded-md
          border border-gray-300 bg-white
          text-blue-600 hover:bg-gray-50 transition
        "
        title="Modificar Datos Base"
      >
        <FileSignature className="h-5 w-5" />
      </button>

      {/* --- El Modal --- */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center 
                  bg-gray-900/35 backdrop-blur-sm p-4"onClick={handleCloseModal} >
    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg" onClick={(e) => e.stopPropagation()} >
            <div className="flex justify-between items-center mb-4 border-b pb-3">
              <h2 className="text-lg font-semibold text-gray-800">
                Modificar Datos del Reclamo: {claim.numero}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Formulario (similar a 'crear-reclamo') */}
            <div className="flex-1 overflow-y-auto pr-2 space-y-4">
              
              <div>
                <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700">Descripción *</label>
                <textarea
                  id="descripcion" name="descripcion" rows="3"
                  value={formData.descripcion} onChange={handleChange}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="calle" className="block text-sm font-medium text-gray-700">Calle *</label>
                  <input type="text" id="calle" name="calle"
                    value={formData.calle} onChange={handleChange}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                  />
                </div>
                <div>
                  <label htmlFor="altura" className="block text-sm font-medium text-gray-700">Altura *</label>
                  <input type="text" id="altura" name="altura"
                    value={formData.altura} onChange={handleChange}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="entre" className="block text-sm font-medium text-gray-700">Entre (Opcional)</label>
                  <input type="text" id="entre" name="entre"
                    value={formData.entre} onChange={handleChange}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                  />
                </div>
                <div>
                  <label htmlFor="calle2" className="block text-sm font-medium text-gray-700">y (Opcional)</label>
                  <input type="text" id="calle2" name="calle2"
                    value={formData.calle2} onChange={handleChange}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="barrio" className="block text-sm font-medium text-gray-700">Barrio *</label>
                <input type="text" id="barrio" name="barrio"
                  value={formData.barrio} onChange={handleChange}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="categoria" className="block text-sm font-medium text-gray-700">Categoría *</label>
                  <select id="categoria" name="categoria"
                    value={formData.categoria} onChange={handleChange}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black bg-white"
                  >
                    {categorias.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="urgencia" className="block text-sm font-medium text-gray-700">Nivel de Urgencia *</label>
                  <select id="urgencia" name="urgencia"
                    value={formData.urgencia} onChange={handleChange}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black bg-white"
                  >
                    {urgencias.map((urg) => (
                      <option key={urg} value={urg}>{urg}</option>
                    ))}
                  </select>
                </div>
              </div>

              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}
            </div>

            {/* Acciones */}
            <div className="flex justify-end gap-4 pt-4 border-t mt-4">
              <button
                onClick={handleCloseModal} disabled={isLoading}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleSubmit} disabled={isLoading}
                className="flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded-md text-sm font-medium hover:bg-blue-800 disabled:opacity-50"
              >
                {isLoading ? ( <Loader2 className="h-4 w-4 animate-spin" /> ) : ( <Send className="h-4 w-4" /> )}
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}