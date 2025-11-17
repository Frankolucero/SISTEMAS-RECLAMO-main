import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET() {
  // Solo moderadores pueden ver esta info
  const session = await getServerSession(authOptions);
  if (!session || session.user.rol !== 'MODERADOR') {
    return new NextResponse('No autorizado', { status: 401 });
  }

  try {
    const count = await prisma.user.count({
      where: { isApproved: false },
    });

    return NextResponse.json({ count });
  } catch (error) {
    console.error('Error obteniendo usuarios pendientes:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}
