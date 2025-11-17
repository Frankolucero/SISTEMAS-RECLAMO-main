import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function POST(request, context) {
  const { id: claimId } = await context.params;

  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse('No autorizado', { status: 401 });
  }
  const userId = session.user.id;

  // 1. OBTENER 'responsables' DEL BODY
  const { nuevoEstado, descripcion, responsables } = await request.json(); 
  
  if (!nuevoEstado || !descripcion) {
    return new NextResponse('Faltan datos (nuevo estado o descripción)', { status: 400 });
  }

  try {
    const currentClaim = await prisma.claim.findUnique({
      where: { id: claimId },
      select: { estado: true },
    });

    if (!currentClaim) {
      return new NextResponse('Reclamo no encontrado', { status: 404 });
    }

    const [updatedClaim, newActivityLog] = await prisma.$transaction([
      prisma.claim.update({
        where: { id: claimId },
        data: { estado: nuevoEstado },
      }),
      prisma.activityLog.create({
        data: {
          texto: descripcion,
          estadoAnterior: currentClaim.estado,
          estadoNuevo: nuevoEstado,
          responsables: responsables || [], // <-- 2. GUARDAR LA LISTA DE RESPONSABLES
          claimId,
          userId,
        },
      }),
    ]);

    return NextResponse.json(newActivityLog, { status: 201 });
  } catch (error) {
    console.error('Error al actualizar estado:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}