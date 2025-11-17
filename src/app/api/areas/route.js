import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// API para obtener TODAS las áreas
export async function GET(request) {
  try {
    const areas = await prisma.area.findMany({
      orderBy: { nombre: 'asc' },
    });
    // Filtramos "Otro" para que no sea una opción seleccionable en el registro
    const filteredAreas = areas.filter(area => area.nombre !== 'Otro');

    return NextResponse.json(filteredAreas);
    
  } catch (error) {
    console.error('Error al obtener áreas:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}