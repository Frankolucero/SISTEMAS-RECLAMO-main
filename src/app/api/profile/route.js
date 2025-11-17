import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import bcrypt from 'bcryptjs';

// --- GET: OBTENER LOS DATOS DEL PERFIL ACTUAL ---
export async function GET(request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse('No autorizado', { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        email: true,
        nombre: true,
        apellido: true,
        telefono: true,
        rol: true,
        area: {
          select: { nombre: true }
        },
        foto: true // <-- ¡AÑADE ESTA LÍNEA!
      }
    });
    return NextResponse.json(user);
  } catch (error) {
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}

// --- PUT: ACTUALIZAR LOS DATOS DEL PERFIL ---
export async function PUT(request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse('No autorizado', { status: 401 });
  }

  const userId = session.user.id;
  
  try {
    const body = await request.json();
    const { nombre, apellido, telefono, email, password } = body;

    const dataToUpdate = {
      nombre,
      apellido,
      telefono: telefono || null,
    };

    // --- Validación de Email ---
    if (email && email !== session.user.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email: email },
      });
      if (emailExists) {
        return new NextResponse('El email ya está en uso por otra cuenta', { status: 409 });
      }
      dataToUpdate.email = email;
    }

    // --- Validación de Contraseña ---
    // Solo actualiza la contraseña si el usuario escribió una nueva
    if (password && password.length > 0) {
      if (password.length < 6) {
        return new NextResponse('La contraseña debe tener al menos 6 caracteres', { status: 400 });
      }
      dataToUpdate.password = await bcrypt.hash(password, 10);
    }

    // --- Actualizar la base de datos ---
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: dataToUpdate,
    });

    return NextResponse.json(updatedUser);

  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}