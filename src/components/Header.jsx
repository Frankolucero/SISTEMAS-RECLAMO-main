

  'use client';

  import Image from "next/image";
  import { useSession, signOut } from 'next-auth/react';
  import { LogOut, UserCircle } from 'lucide-react';
  import Link from 'next/link'; // <-- 1. IMPORTA LINK

 // ... (imports, etc.)


export default function Header() {
    const { data: session } = useSession();

    return (
      <header className=" bg-white shadow-sm border-b border-gray-200">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            
            {/* 🔵 Logo más grande */}
            <div className="flex items-center">
              <Image
                src="/muni-header.webp"
                alt="Logo Municipalidad Villa Mercedes"
                width={500  }     // ← Aumentado
                height={300}     // ← Aumentadoz
                className="object-contain"
                priority
              />
            </div>


          {/* 🔵 Usuario a la derecha */}
          <div className="flex items-center">
            
            <Link href="/dashboard/profile" className="flex items-center cursor-pointer" title="Ver mi perfil">
              <div className="mr-3 text-right">
                <div className="text-sm font-medium text-gray-800">
                  {session?.user?.nombreCompleto || 'Usuario'}
                </div>
                <div className="text-xs font-medium text-gray-500 capitalize">
                  {session?.user?.rol ? session.user.rol.toLowerCase() : 'Rol'}
                </div>
              </div>

              {/* --- AQUÍ ESTÁ EL CAMBIO --- */}
              {session?.user?.foto ? (
                // 1. Imagen real (si existe)
                <Image
                  src={session.user.foto}
                  alt="Foto"
                  width={60} // 40px
                  height={60} // 40px
                  className="
                    h-15 w-15           /* Tamaño fijo 40x40px */
                    rounded-full       /* ¡Totalmente redonda! */
                    object-cover       /* Evita que la imagen se estire */
                    border-2           /* Borde de 2px */
                    border-gray-300    /* Color de borde gris */
                  "
                />
              ) : (
                // 2. Icono de reemplazo (si no hay foto)
                <UserCircle 
                  className="
                    h-10 w-10           /* Tamaño fijo 40x40px */
                    rounded-full       /* ¡Totalmente redonda! */
                    text-gray-400      /* Color del ícono */
                    border-2           /* Borde de 2px */
                    border-gray-300    /* Color de borde gris */
                  " 
                />
              )}
              {/* --- FIN DEL CAMBIO --- */}

            </Link>
            
            {/* ... (Botón de Salir) ... */}
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="ml-4 p-4 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100"
              title="Salir"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}