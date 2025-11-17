import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function DELETE(request, context) {
  // Solución para el error de Promise
  const { id: claimId } = await context.params;

  const session = await getServerSession(authOptions);
  if (session?.user?.rol !== "MODERADOR") {
    return new NextResponse("No autorizado", { status: 401 });
  }

  try {
    // 1. Verificamos el estado actual (para el log)
    const currentClaim = await prisma.claim.findUnique({
      where: { id: claimId },
      select: { estado: true },
    });

    if (!currentClaim) {
      return new NextResponse("Reclamo no encontrado", { status: 404 });
    }

    if (currentClaim.estado === 'ELIMINADO') {
      return new NextResponse("El reclamo ya está eliminado", { status: 400 });
    }

    // 2. Transacción: actualiza reclamo + crea log
    // ¡YA NO BORRAMOS NADA!
    const [updatedClaim, newActivityLog] = await prisma.$transaction([
      
      // Operación 1: Actualizar el estado del reclamo a 'ELIMINADO'
      prisma.claim.update({
        where: { id: claimId },
        data: { estado: 'ELIMINADO' },
      }),

      // Operación 2: Crear el log final de "Eliminado"
      prisma.activityLog.create({
        data: {
          texto: "El reclamo ha sido eliminado del sistema.",
          estadoAnterior: currentClaim.estado,
          estadoNuevo: 'ELIMINADO',
          claimId: claimId,
          userId: session.user.id, // El Moderador que lo eliminó
        },
      }),
    ]);

    return NextResponse.json({
      message: "Reclamo marcado como eliminado",
    });

  } catch (error) {
    console.error("Error al marcar reclamo como eliminado:", error);
    if (error.code === "P2025") {
      return new NextResponse("Reclamo no encontrado", { status: 404 });
    }
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}

export async function GET(request, context) {
  // ✅ Desestructurar correctamente los params en Next.js 15+
  const params = await context.params;
  const claimId = params?.id;

  // 1. Verificar sesión
  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse("No autorizado", { status: 401 });
  }

  try {
    // 2. Validar el ID
    if (!claimId) {
      return new NextResponse("ID inválido", { status: 400 });
    }

    // 3. Buscar el reclamo
    const claim = await prisma.claim.findUnique({
      where: { id: claimId },
      include: {
        asignadoA: {
          select: {
            area: { select: { nombre: true } },
          },
        },
        createdBy: {
          select: { nombre: true, apellido: true },
        },
        activityLogs: {
          include: {
            user: { select: { nombre: true, apellido: true } },
          },
          orderBy: { createdAt: "asc" },
        },
        comentarios: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!claim) {
      return new NextResponse("Reclamo no encontrado", { status: 404 });
    }

    return NextResponse.json(claim);
  } catch (error) {
    console.error("Error al obtener detalles del reclamo:", error);
    return new NextResponse("Error interno del servidor", { status: 500 });
  }
}
