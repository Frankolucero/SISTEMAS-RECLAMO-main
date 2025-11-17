import { put } from '@vercel/blob'; // 1. Importar Vercel Blob
import prisma from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json({ error: 'No se subió archivo' }, { status: 400 });
    }

    // 2. Crear un nombre único para el archivo
    const filename = `users/${session.user.id}/${file.name}`;

    // 3. Subir el archivo a Vercel Blob
    const blob = await put(filename, file, {
      access: 'public', // Hacerlo público para que se pueda ver
    });

    // 4. Actualizar la base de datos con la URL de Vercel Blob
    //    Usamos 'avatarUrl' (del schema) y no 'foto'
    await prisma.user.update({
      where: { id: session.user.id },
      data: { avatarUrl: blob.url }, // <-- Usamos avatarUrl
    });

    // 5. Devolver la URL pública
    return NextResponse.json({ url: blob.url });

  } catch (error) {
    console.error('Error subiendo avatar:', error);
    return NextResponse.json({ error: 'Error en el servidor' }, { status: 500 });
  }
}