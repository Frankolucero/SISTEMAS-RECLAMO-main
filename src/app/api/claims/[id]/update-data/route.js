import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// API para MODIFICAR LOS DATOS BASE de un reclamo
export async function PUT(request, context) {
  const { id: claimId } = await context.params;

  // 1. Proteger la ruta: Solo Moderadores
  const session = await getServerSession(authOptions);
  if (session?.user?.rol !== 'MODERADOR') {
    return new NextResponse('No autorizado', { status: 401 });
  }

  // 2. Obtener los nuevos datos del modal
  const body = await request.json();
  const {
    descripcion, calle, altura, entre, calle2, barrio, categoria, urgencia
  } = body;

  // (Validación simple)
  if (!descripcion || !calle || !altura || !barrio || !categoria || !urgencia) {
    return new NextResponse('Faltan datos obligatorios', { status: 400 });
  }

  try {
    // 3. Obtener el estado actual (para el log)
    const currentClaim = await prisma.claim.findUnique({
      where: { id: claimId },
      select: { estado: true }
    });

    if (!currentClaim) {
      return new NextResponse('Reclamo no encontrado', { status: 404 });
    }

    // 4. Usar una Transacción
    const [updatedClaim, newActivityLog] = await prisma.$transaction([
      
      // Operación 1: Actualizar el reclamo con los nuevos datos
      prisma.claim.update({
        where: { id: claimId },
        data: {
          descripcion,
          calle,
          altura,
          entre: entre || null,
          calle2: calle2 || null,
          barrio,
          categoria,
          urgencia,
          // NOTA: No cambiamos el 'estado' aquí
        },
      }),

      // Operación 2: Crear un log de auditoría
      prisma.activityLog.create({
        data: {
          texto: "Datos base del reclamo actualizados por el moderador.",
          estadoAnterior: currentClaim.estado, // El estado no cambia
          estadoNuevo: currentClaim.estado,    // El estado no cambia
          claimId: claimId,
          userId: session.user.id,
        },
      }),
    ]);

    return NextResponse.json(updatedClaim);

  } catch (error) {
    console.error('Error al actualizar datos del reclamo:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}