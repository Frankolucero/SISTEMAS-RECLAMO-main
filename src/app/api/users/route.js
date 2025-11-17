import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// API para obtener usuarios (ej: para el modal de asignación)
export async function GET(request) {
  // 1. Proteger la ruta: Solo usuarios logueados
  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse('No autorizado', { status: 401 });
  }

  // 2. Revisar si hay filtros en la URL (ej: /api/users?rol=EXTERNO&area=Luminarias)
  const { searchParams } = new URL(request.url);
  const rol = searchParams.get('rol');
  const area = searchParams.get('area');

  const where = {
    isApproved: true, // Siempre traer solo usuarios aprobados
    ...(rol ? { rol } : {}),
    ...(area ? { area: { nombre: area } } : {}), // 👈 Filtra por nombre del área si viene
  };

  try {
    // 3. Buscar los usuarios
    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        nombre: true,
        apellido: true,
        area: {
          select: { nombre: true },
        },
      },
      orderBy: {
        nombre: 'asc',
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}
