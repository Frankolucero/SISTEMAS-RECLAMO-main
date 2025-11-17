import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// API para ASIGNAR un reclamo a un usuario
export async function PUT(request, context) {
  const { id: claimId } = await context.params; // 👈 agregamos await acá
  const { userId } = await request.json(); // ID del usuario al que se asigna

  // 1. Proteger la ruta: Solo Moderadores
  const session = await getServerSession(authOptions);
  if (session?.user?.rol !== 'MODERADOR') {
    return new NextResponse('No autorizado', { status: 401 });
  }

  if (!userId) {
    return new NextResponse('Falta el ID del usuario', { status: 400 });
  }

  try {
    // 2. Actualizar el reclamo
    const updatedClaim = await prisma.claim.update({
      where: { id: claimId },
      data: {
        asignadoAId: userId, // Asignamos el ID del usuario
        estado: 'ASIGNADO',  // Cambiamos el estado
      },
    });

    return NextResponse.json(updatedClaim);
  } catch (error) {
    console.error('Error al asignar reclamo:', error);
    if (error.code === 'P2025') {
      return new NextResponse('Reclamo no encontrado', { status: 404 });
    }
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}
