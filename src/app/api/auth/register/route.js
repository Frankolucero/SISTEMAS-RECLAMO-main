import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  try {
    const body = await request.json();
    // AHORA RECIBIMOS MÁS CAMPOS:
    const { email, nombre, apellido, telefono, rolSolicitado, password, areaId } = body;

    // 1. Validar que los datos obligatorios llegaron
    // 'apellido' y 'rolSolicitado' ahora son obligatorios
    if (!email || !nombre || !apellido || !rolSolicitado || !password) {
      return new NextResponse('Faltan datos obligatorios', { status: 400 });
    }

    // 2. Revisar si el email ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email: email },
    });

    if (existingUser) {
      return new NextResponse('El email ya está registrado', { status: 409 });
    }

    // 3. Hashear la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Crear el usuario en la base de datos
    const user = await prisma.user.create({
      data: {
        email: email,
        nombre: nombre,
        apellido: apellido,
        telefono: telefono || null,
        rol: 'EXTERNO',
        rolSolicitado: rolSolicitado,
        areaId: areaId, // <-- AÑADIDO (será null si el rol es Moderador)
        password: hashedPassword,
        isApproved: false,
      },
    });

    // 5. Responder con éxito
    return NextResponse.json(
      {
        id: user.id,
        email: user.email,
        nombre: user.nombre,
        apellido: user.apellido,
        rolSolicitado: user.rolSolicitado,
        isApproved: user.isApproved,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error en el registro:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}