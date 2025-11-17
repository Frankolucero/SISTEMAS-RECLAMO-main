import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// params (de [id]) nos da el ID del usuario a aprobar
export async function PUT(request, context) {
  const { id } = await context.params;

  // 1. Proteger la ruta: Solo Moderadores
  const session = await getServerSession(authOptions);
  if (session?.user?.rol !== 'MODERADOR') {
    return new NextResponse('No autorizado', { status: 401 });
  }

  try {
    // 2. Buscar al usuario pendiente
    const userToApprove = await prisma.user.findUnique({
      where: { id: id },
    });

    if (!userToApprove) {
      return new NextResponse('Usuario no encontrado', { status: 404 });
    }

    // 3. Aprobar al usuario:
    // - Ponemos 'isApproved' en 'true'
    // - Asignamos el 'rol' oficial basado en el 'rolSolicitado'
    const updatedUser = await prisma.user.update({
      where: { id: id },
      data: {
        isApproved: true,
        rol: userToApprove.rolSolicitado, // Asignamos el rol que pidió
      },
    });

    return NextResponse.json(updatedUser);

  } catch (error) {
    console.error('Error al aprobar usuario:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}