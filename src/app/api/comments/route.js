import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// API para AÑADIR un comentario (feedback) anónimo a un reclamo
export async function POST(request) {
  try {
    const body = await request.json();
    const { claimId, texto } = body;

    // 1. Validar que los datos llegaron
    if (!claimId || !texto) {
      return new NextResponse('Faltan datos (ID de reclamo o texto)', { status: 400 });
    }

    // 2. Crear el comentario en la base de datos
    const newComment = await prisma.comment.create({
      data: {
        texto: texto,
        claimId: claimId,
        isAnonimo: true, // <-- ¡Importante! Lo marcamos como anónimo
      },
    });

    return NextResponse.json(newComment, { status: 201 }); // 201 = Creado

  } catch (error) {
    console.error('Error al crear comentario:', error);
    if (error.code === 'P2003') { // Error de Foreign Key (el claimId no existe)
      return new NextResponse('El reclamo no existe', { status: 404 });
    }
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}