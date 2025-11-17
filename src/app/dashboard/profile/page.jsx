'use client';

import { useState, useEffect } from 'react';
import { Loader2, UserCircle, Edit, Save, X, Lock, Mail, Phone, Layers, Briefcase, CheckCircle, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react'; // Para refrescar la sesión del cliente si cambia el nombre

export default function ProfilePage() {
  const router = useRouter();
  const { update: updateSession } = useSession(); // Función para actualizar la sesión de NextAuth
  
  // Datos originales del usuario (solo lectura, para resetear si se cancela)
  const [originalData, setOriginalData] = useState(null);

  // Datos que se están editando en el formulario
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: '',
    password: '',
    confirmPassword: '',
  });
  
  // Estados de UI
  const [isLoading, setIsLoading] = useState(true); // Carga inicial de la página
  const [isSaving, setIsSaving] = useState(false);   // Guardando cambios en la API
  const [isEditing, setIsEditing] = useState(false); // Modo de edición activado/desactivado
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // 1. Cargar los datos del usuario al montar la página
  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);
      setError('');
      try {
        const res = await fetch('/api/profile');
        if (!res.ok) throw new Error('No se pudieron cargar los datos del perfil.');
        const data = await res.json();
        
        // Almacenar los datos originales
        setOriginalData(data);
        
        // Llenar el formulario con los datos
        setFormData({
          nombre: data.nombre || '',
          apellido: data.apellido || '',
          email: data.email || '',
          telefono: data.telefono || '',
          password: '',
          confirmPassword: '',
        });
        
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, []); // Se ejecuta solo una vez al cargar el componente

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Activa el modo edición
  const handleEditClick = () => {
    setIsEditing(true);
    setError('');
    setSuccess('');
  };

  // Cancela el modo edición y resetea los datos del formulario a los originales
  const handleCancelEdit = () => {
    setIsEditing(false);
    setError('');
    setSuccess('');
    if (originalData) {
      setFormData({
        nombre: originalData.nombre || '',
        apellido: originalData.apellido || '',
        email: originalData.email || '',
        telefono: originalData.telefono || '',
        password: '', // Siempre limpiar contraseñas
        confirmPassword: '',
      });
    }
  };

  // 2. Enviar los datos actualizados a la API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    // Validar contraseña solo si se están escribiendo nuevas
    if (formData.password || formData.confirmPassword) {
      if (formData.password !== formData.confirmPassword) {
        setError('Las nuevas contraseñas no coinciden.');
        return;
      }
      if (formData.password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres.');
        return;
      }
    }

    setIsSaving(true);
    
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: formData.nombre,
          apellido: formData.apellido,
          email: formData.email,
          telefono: formData.telefono,
          password: formData.password, 
        }),
      });

      if (!res.ok) {
        const errorMsg = await res.text(); // La API devuelve texto en caso de error
        throw new Error(errorMsg || 'Error desconocido al guardar.');
      }

      const updatedUser = await res.json(); // La API devuelve el usuario actualizado
      
      setSuccess('¡Perfil actualizado con éxito!');
      setError(''); // Limpia errores anteriores
      setIsEditing(false); // Sale del modo edición
      
      // Actualiza los datos originales por si el usuario guarda y edita de nuevo
      setOriginalData({
        ...originalData,
        ...updatedUser, // Sobrescribe con los nuevos datos
        area: originalData?.area // Mantener el área si existe
      });

      // Limpia los campos de contraseña
      setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
      
      // Actualiza la sesión de NextAuth para que el Header muestre el nombre correcto
      // Esto es crucial si el usuario modificó su nombre/apellido
      updateSession();
      router.refresh(); // Refresca los datos en general (útil para el header si no se usa updateSession)


    } catch (err) {
      setError(err.message);
      setSuccess('');
    } finally {
      setIsSaving(false);
    }
  };

  // 3. Mostrar estado de carga inicial de la página
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[400px]">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
        <span className="ml-3 text-lg text-gray-700">Cargando perfil...</span>
      </div>
    );
  }

  // Si no hay datos (ej. error al cargar)
  if (!originalData && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-red-700">
        <AlertTriangle className="h-12 w-12 mb-4" />
        <p className="text-xl font-semibold">No se pudo cargar la información del perfil.</p>
        {error && <p className="text-sm mt-2">{error}</p>}
      </div>
    );
  }

  // 4. Renderizar el formulario/vista
  return (
    <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-4xl mx-auto border border-gray-100">
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <h1 className="text-2xl font-bold text-gray-800">Mi Perfil</h1>
        {!isEditing && (
          <button
            onClick={handleEditClick}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 transition"
          >
            <Edit className="h-5 w-5" />
            Modificar Información
          </button>
        )}
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* --- Sección de Foto y Nombre --- */}
        <div className="flex items-center space-x-6">
          <div className="flex-shrink-0 relative">
  {originalData.foto ? (
    <img
      src={originalData.foto}
      alt="Foto de perfil"
      className="h-24 w-24 object-cover rounded-full border-2 border-gray-200 cursor-pointer"
      onClick={() => document.getElementById("fileInput").click()}
    />
  ) : (
    <UserCircle
      className="h-24 w-24 text-gray-400 border-2 border-gray-200 rounded-full cursor-pointer"
      onClick={() => document.getElementById("fileInput").click()}
    />
  )}

  {/* input hidden */}
  <input
    id="fileInput"
    type="file"
    className="hidden"
    accept="image/*"
    onChange={async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/profile/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.url) {
        // actualización instantánea
        setOriginalData(prev => ({ ...prev, foto: data.url }));
        updateSession();       // 🔵 refresca la sesión de NextAuth
      }
    }}
  />
</div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              {originalData.nombre} {originalData.apellido}
            </h2>
            <p className="text-lg text-gray-600 capitalize">
              {originalData.rol?.toLowerCase()}
            </p>
            {originalData.rol === 'EXTERNO' && originalData.area?.nombre && (
              <p className="text-sm text-gray-500 flex items-center mt-1">
                <Layers className="h-4 w-4 mr-1 text-gray-400" /> Área: {originalData.area.nombre}
              </p>
            )}
          </div>
        </div>

        {/* --- Información Personal (Editable) --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          {/* Nombre */}
          <div>
            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 flex items-center">
              <Briefcase className="h-4 w-4 mr-1 text-gray-500" /> Nombre *
            </label>
            {isEditing ? (
              <input
                type="text" name="nombre" id="nombre"
                value={formData.nombre} onChange={handleChange}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-blue-500 focus:border-blue-500"
                required
              />
            ) : (
              <p className="text-lg text-gray-800 p-2">{originalData.nombre}</p>
            )}
          </div>

          {/* Apellido */}
          <div>
            <label htmlFor="apellido" className="block text-sm font-medium text-gray-700 flex items-center">
              <Briefcase className="h-4 w-4 mr-1 text-gray-500" /> Apellido *
            </label>
            {isEditing ? (
              <input
                type="text" name="apellido" id="apellido"
                value={formData.apellido} onChange={handleChange}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-blue-500 focus:border-blue-500"
                required
              />
            ) : (
              <p className="text-lg text-gray-800 p-2">{originalData.apellido}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 flex items-center">
              <Mail className="h-4 w-4 mr-1 text-gray-500" /> Email *
            </label>
            {isEditing ? (
              <input
                type="email" name="email" id="email"
                value={formData.email} onChange={handleChange}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-blue-500 focus:border-blue-500"
                required
              />
            ) : (
              <p className="text-lg text-gray-800 p-2">{originalData.email}</p>
            )}
          </div>

          {/* Teléfono */}
          <div>
            <label htmlFor="telefono" className="block text-sm font-medium text-gray-700 flex items-center">
              <Phone className="h-4 w-4 mr-1 text-gray-500" /> Teléfono (Opcional)
            </label>
            {isEditing ? (
              <input
                type="tel" name="telefono" id="telefono"
                value={formData.telefono} onChange={handleChange}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="text-lg text-gray-800 p-2">{originalData.telefono || 'No especificado'}</p>
            )}
          </div>
        </div>
        
        {/* --- Sección de Cambiar Contraseña (Solo en modo edición) --- */}
        {isEditing && (
          <>
            <div className="border-t pt-8 mt-8 space-y-4">
              <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <Lock className="h-5 w-5 text-gray-600" />
                Cambiar Contraseña
              </h3>
              <p className="text-sm text-gray-600">
                Dejar ambos campos en blanco si no deseas cambiar tu contraseña.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">Nueva Contraseña</label>
                  <input
                    type="password" name="password" id="password"
                    value={formData.password} onChange={handleChange}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">Confirmar Contraseña</label>
                  <input
                    type="password" name="confirmPassword" id="confirmPassword"
                    value={formData.confirmPassword} onChange={handleChange}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md text-black focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* --- Mensajes de Feedback --- */}
        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-700 p-3 rounded-lg border border-red-200">
            <AlertTriangle className="h-5 w-5" />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 bg-green-50 text-green-700 p-3 rounded-lg border border-green-200">
            <CheckCircle className="h-5 w-5" />
            <span className="text-sm font-medium">{success}</span>
          </div>
        )}

        {/* --- Botones de Acción (Solo en modo edición) --- */}
        {isEditing && (
          <div className="flex justify-end gap-4 border-t pt-6 mt-6">
            <button
              type="button" // Importante: para que no envíe el formulario
              onClick={handleCancelEdit}
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-2 border border-gray-300 rounded-md text-gray-700 font-medium hover:bg-gray-50 transition"
            >
              <X className="h-5 w-5" />
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-2 bg-blue-700 text-white rounded-md font-medium hover:bg-blue-800 disabled:opacity-50 transition"
            >
              {isSaving ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Save className="h-5 w-5" />
              )}
              {isSaving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}