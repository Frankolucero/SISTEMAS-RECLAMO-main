'use client'; // <-- Marcamos como Componente de Cliente

import { useRouter } from 'next/navigation';
import { LogOut, UserCircle } from 'lucide-react';

export default function HeaderInvitado() {
  const router = useRouter();

  const handleExit = () => {
    // "Salir" para un invitado significa volver al Login
    router.push('/login'); 
  };

  return (
    <header className=" mx-auto flex justify-between  items-center mb-8 py-4 bg-white border-b-2">
      {/* Lado izquierdo: Título */}
      <span className="text-lg font-semibold text-gray-700 ml-10">
        Municipalidad de Villa Mercedes
      </span>
      
      {/* Lado derecho: Info de Invitado y Salir */}
      <div className="flex items-center mr-10">
        <div className="text-right mr-3">
          <p className="font-medium text-gray-800">Invitado</p>
          <p className="text-sm text-gray-500">Usuario</p>
        </div>
        <UserCircle className="h-10 w-10 text-gray-400" />
        <button
          onClick={handleExit}
          className="ml-4 p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100"
          title="Salir (Ir a Login)"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}