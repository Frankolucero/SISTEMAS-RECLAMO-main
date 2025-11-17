import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// params (de [id]) nos da el ID del usuario a rechazar
export async function DELETE(request, context) {
  const { id } = await context.params;

  // 1. Proteger la ruta: Solo Moderadores
  const session = await getServerSession(authOptions);
  if (session?.user?.rol !== 'MODERADOR') {
    return new NextResponse('No autorizado', { status: 401 });
  }

  try {
    // 2. Eliminar al usuario
    await prisma.user.delete({
      where: { id: id },
    });

    return NextResponse.json({ message: 'Usuario rechazado y eliminado' });

  } catch (error) {
    console.error('Error al rechazar usuario:', error);
    // Manejar el caso de que el usuario no exista
    if (error.code === 'P2025') {
      return new NextResponse('Usuario no encontrado', { status: 404 });
    }
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}