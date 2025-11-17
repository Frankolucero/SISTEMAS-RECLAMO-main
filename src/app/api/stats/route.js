import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Helper para obtener los meses (Ene, Feb, Mar...)
const getMonthName = (monthNumber) => {
  const date = new Date();
  date.setMonth(monthNumber - 1);
  return date.toLocaleString('es-AR', { month: 'short' }).replace('.', '');
};

export async function GET(request) {
  try {
    // 1. LEER LOS FILTROS DE LA URL
    // Ej: /api/stats?year=2025&month=11&category=Luminarias&periodType=mensual
    const { searchParams } = new URL(request.url);
    const year = searchParams.get('year') ? parseInt(searchParams.get('year')) : null;
    const month = searchParams.get('month') ? parseInt(searchParams.get('month')) : null;
    const category = searchParams.get('category');
    const periodType = searchParams.get('periodType') || 'anual';

    // 2. CONSTRUIR LA CLÁUSULA 'WHERE' DE PRISMA
    const whereClause = {
      NOT: { estado: 'ELIMINADO' } // <-- ¡AÑADE ESTO PARA EXCLUIRLOS!
    };
    if (category) {
      whereClause.categoria = category;
    }

    if (year) {
      let startDate, endDate;
      if (periodType === 'mensual' && month) {
        // Filtro para un mes específico
        startDate = new Date(year, month - 1, 1);
        endDate = new Date(year, month, 0); // El día 0 del siguiente mes es el último del mes actual
      } else {
        // Filtro para un año entero
        startDate = new Date(year, 0, 1);
        endDate = new Date(year, 11, 31, 23, 59, 59);
      }
      whereClause.createdAt = {
        gte: startDate,
        lte: endDate,
      };
    }

    // 3. OBTENER TODOS LOS RECLAMOS QUE COINCIDEN CON LOS FILTROS
    // Hacemos una sola gran consulta
    const claims = await prisma.claim.findMany({
      where: whereClause,
      select: {
        estado: true,
        categoria: true,
        barrio: true,
        createdAt: true,
      },
    });
    
    // 4. PROCESAR LOS DATOS EN JAVASCRIPT

    // --- A. Para las Tarjetas de Resumen y Gráfico de Estados ---
    const statsPorEstado = { PENDIENTE: 0, ASIGNADO: 0, EN_PROCESO: 0, RESUELTO: 0, CERRADO: 0 };
    let totalReclamos = 0;
    
    claims.forEach((claim) => {
      if (claim.estado in statsPorEstado) {
        statsPorEstado[claim.estado]++;
      }
      totalReclamos++;
    });

    const summary = {
      total: totalReclamos,
      pendientes: statsPorEstado.PENDIENTE,
      enProceso: statsPorEstado.EN_PROCESO,
      resueltos: statsPorEstado.RESUELTO,
      // Mapeamos para el gráfico de barras
      estadosData: Object.entries(statsPorEstado).map(([name, count]) => ({
        name: name.replace('_', ' '),
        Cantidad: count,
      })),
    };


    // --- B. Para el Gráfico de Evolución (Línea) ---
    let evolucionData = {};
    if (periodType === 'mensual' && year && month) {
      // Agrupar por día
      const daysInMonth = new Date(year, month, 0).getDate();
      // Inicializar todos los días del mes en 0
      for (let i = 1; i <= daysInMonth; i++) {
        evolucionData[i] = { name: `${i}`, Total: 0 };
      }
      claims.forEach((claim) => {
        const day = claim.createdAt.getDate();
        evolucionData[day].Total++;
      });
    } else {
      // Agrupar por mes (Anual)
      // Inicializar todos los meses en 0
      for (let i = 1; i <= 12; i++) {
        evolucionData[i] = { name: getMonthName(i), Total: 0 };
      }
      claims.forEach((claim) => {
        const month = claim.createdAt.getMonth() + 1; // 1-12
        evolucionData[month].Total++;
      });
    }


    // --- C. Para el Gráfico de Categorías (Barras Horizontales) ---
    const statsPorCategoria = {};
    claims.forEach((claim) => {
      statsPorCategoria[claim.categoria] = (statsPorCategoria[claim.categoria] || 0) + 1;
    });
    const categoriasData = Object.entries(statsPorCategoria)
      .map(([name, count]) => ({ name, Cantidad: count }))
      .sort((a, b) => b.Cantidad - a.Cantidad);


    // --- D. Para el Gráfico de Barrios (Torta) ---
    const statsPorBarrio = {};
    claims.forEach((claim) => {
      statsPorBarrio[claim.barrio] = (statsPorBarrio[claim.barrio] || 0) + 1;
    });
    const barriosData = Object.entries(statsPorBarrio)
      .map(([name, count]) => ({ name, value: count })) // 'value' es requerido por el PieChart
      .sort((a, b) => b.value - a.value)
      .slice(0, 5); // Tomamos los 5 barrios más afectados


    // 5. DEVOLVER EL JSON COMPLETO
    return NextResponse.json({
      summary,
      evolucion: Object.values(evolucionData),
      categorias: categoriasData,
      barrios: barriosData,
    });

  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}