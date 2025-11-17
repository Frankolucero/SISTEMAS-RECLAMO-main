import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

// Función para generar el próximo número de seguimiento
async function getNextClaimNumber() {
  const currentYear = new Date().getFullYear();
  const yearPrefix = `VM-${currentYear}-`;

  // 1. Encontrar el último reclamo de ESTE AÑO
  const lastClaim = await prisma.claim.findFirst({
    where: {
      numero: {
        startsWith: yearPrefix,
      },
    },
    orderBy: {
      numero: 'desc', // Ordenamos de forma descendente (VM-2025-003, VM-2025-002, ...)
    },
    select: {
      numero: true,
    },
  });

  let nextId = 1; // Por defecto, empezamos en 1

  if (lastClaim) {
    // 2. Extraer el número (ej. "003" de "VM-2025-003")
    const lastIdStr = lastClaim.numero.split('-')[2];
    const lastId = parseInt(lastIdStr, 10);
    nextId = lastId + 1; // El siguiente será 4
  }

  // 3. Formatear el número (ej. 4 -> "004")
  const nextIdPadded = nextId.toString().padStart(3, '0');
  
  return `${yearPrefix}${nextIdPadded}`; // Devuelve "VM-2025-004"
}


// --- El Endpoint POST ---
// --- REEMPLAZA TU FUNCIÓN POST CON ESTA ---
export async function POST(request) {
  // 1. Proteger la ruta
  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse('No autorizado', { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      descripcion, calle, altura, entre, calle2, barrio, categoria, urgencia,
    } = body;

    // 2. Validar datos
    if (!descripcion || !calle || !altura || !barrio || !categoria || !urgencia) {
      return new NextResponse('Faltan datos obligatorios', { status: 400 });
    }

    // 3. Obtener el próximo número
    const nextClaimNumber = await getNextClaimNumber();

    // 4. USAR UNA TRANSACCIÓN para crear el reclamo Y el log
    const [newClaim, newActivityLog] = await prisma.$transaction([
      
      // Operación 1: Crear el Reclamo
      prisma.claim.create({
        data: {
          numero: nextClaimNumber,
          descripcion: descripcion,
          calle: calle,
          altura: altura,
          entre: entre || null,
          calle2: calle2 || null,
          barrio: barrio,
          categoria: categoria,
          urgencia: urgencia,
          estado: 'PENDIENTE', // Estado inicial
          createdById: session.user.id, // Quién lo creó
        },
      }),

      // Operación 2: Crear el PRIMER log de actividad
      prisma.activityLog.create({
        data: {
          texto: "Reclamo creado en el sistema.", // Descripción
          estadoAnterior: null,         // No había estado anterior
          estadoNuevo: 'PENDIENTE',     // El nuevo estado es PENDIENTE
          claim: { // Conectamos al reclamo que se está creando
            connect: {
              numero: nextClaimNumber, // Lo conectamos por su número único
            },
          },
          user: { // Conectamos al usuario que lo está creando
            connect: {
              id: session.user.id,
            },
          },
        },
      }),
    ]);

    // 5. Devolver el reclamo creado
    return NextResponse.json(newClaim, { status: 201 });

  } catch (error) {
    console.error('Error al crear el reclamo y su log:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}