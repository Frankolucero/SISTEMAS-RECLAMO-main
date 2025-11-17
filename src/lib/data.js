import prisma from './prisma';

// --- MAPA PARA EL DASHBOARD DE EXTERNOS ---
// Mapeo de Categoría a Área (para el dashboard)
const DASHBOARD_CATEGORY_TO_AREA_MAP = {
  'Luminarias': 'Luminarias',
  'Maleza': 'Espacios Verdes',
  'Baches': 'Obras Públicas',
  'Señalización': 'Señalización',
  'Basura': 'Servicios Públicos',
};

// --- FUNCIÓN PARA EL DASHBOARD (INICIO) ---
export async function getDashboardData(session) {
  const { user } = session; // Obtenemos el usuario (rol, areaId, etc.)

  // Creamos el filtro principal (whereClause)
  const whereClause = {
    NOT: { estado: 'ELIMINADO' } // <-- ¡FILTRO AÑADIDO!
  };

  if (user.rol === 'EXTERNO') {
    // LÓGICA DE EXTERNO
    // Un externo (ej: Luminarias) debe ver:
    // 1. Reclamos ASIGNADOS a él (de cualquier categoría)
    // 2. Reclamos PENDIENTES que sean de su área (ej: categoría "Luminarias")

    // 2a. Encontrar el área del usuario (ej: "Luminarias")
    const userArea = user.areaId
      ? await prisma.area.findUnique({
          where: { id: user.areaId },
          select: { nombre: true },
        })
      : null;

    // 2b. Encontrar las categorías relevantes para esa área (ej: ["Luminarias"])
    let relevantCategories = [];
    if (userArea) {
      relevantCategories = Object.keys(DASHBOARD_CATEGORY_TO_AREA_MAP).filter(
        (key) => DASHBOARD_CATEGORY_TO_AREA_MAP[key] === userArea.nombre
      );
    }

    // 2c. Construir el filtro:
    // (Asignados a mí) O (Pendientes de mi área)
    whereClause.OR = [
      { asignadoAId: user.id },
      {
        estado: 'PENDIENTE',
        categoria: { in: relevantCategories },
      },
    ];
    
  }
  // Si es MODERADOR, whereClause se queda vacío ({}) y ve todo.

  try {
    // 3. Preparamos todas las consultas (¡USANDO EL FILTRO!)

    // Tarjetas de estadísticas
    const totalReclamosPromise = prisma.claim.count({
      where: whereClause, // <-- FILTRO APLICADO
    });
    const pendientesPromise = prisma.claim.count({
      where: { ...whereClause, estado: 'PENDIENTE' }, // <-- FILTRO APLICADO
    });
    const enProcesoPromise = prisma.claim.count({
      where: { ...whereClause, estado: 'EN_PROCESO' }, // <-- FILTRO APLICADO
    });
    const resueltosPromise = prisma.claim.count({
      where: { ...whereClause, estado: 'RESUELTO' }, // <-- FILTRO APLICADO
    });

    // Lista de reclamos recientes
    const reclamosRecientesPromise = prisma.claim.findMany({
      where: whereClause, // <-- FILTRO APLICADO
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        numero: true,
        estado: true,
        urgencia: true,
        descripcion: true,
        barrio: true,
        createdAt: true,
        categoria: true,
      },
    });

    // 4. Ejecutamos todas las consultas en paralelo
    const [
      totalReclamos,
      pendientes,
      enProceso,
      resueltos,
      reclamosRecientes,
    ] = await Promise.all([
      totalReclamosPromise,
      pendientesPromise,
      enProcesoPromise,
      resueltosPromise,
      reclamosRecientesPromise,
    ]);

    // 5. Devolvemos los datos
    return {
      stats: {
        total: totalReclamos,
        pendientes: pendientes,
        enProceso: enProceso,
        resueltos: resueltos,
      },
      reclamosRecientes: reclamosRecientes,
    };

  } catch (error) {
    console.error('Error al obtener datos del dashboard:', error);
    // Devolvemos valores por defecto
    return {
      stats: { total: 0, pendientes: 0, enProceso: 0, resueltos: 0 },
      reclamosRecientes: [],
    };
  }
}


// --- FUNCIÓN PARA EL LISTADO DE RECLAMOS ---
export async function getFilteredClaims(filters, session) {
  const { estado, categoria, query } = filters;
  const { user } = session;

  const where = {
    NOT: { estado: 'ELIMINADO' } // <-- ¡FILTRO AÑADIDO!
  }; // Objeto 'where' de Prisma

  // 1. Lógica de Roles
  if (user.rol === 'EXTERNO') {
    // Un usuario EXTERNO solo ve lo que tiene asignado
    where.asignadoAId = user.id;
  }
  // Un MODERADOR no tiene esta restricción, por lo que ve todo

  // 2. Lógica de Filtros
  if (estado) {
    where.estado = estado; // Ej: 'PENDIENTE'
  }
  if (categoria) {
    where.categoria = categoria;
  }
  if (query) {
    // Busca en múltiples campos
    where.OR = [
      { numero: { contains: query } },
      { descripcion: { contains: query } },
      { barrio: { contains: query } },
      { calle: { contains: query } },
    ];
  }

  // 3. Obtener los reclamos para la tabla principal
  const claimsPromise = prisma.claim.findMany({
    where: where,
    orderBy: { createdAt: 'desc' },
    include: {
      asignadoA: { // Incluimos datos del usuario asignado
        select: { nombre: true, apellido: true },
      },
    },
  });

  // 4. Obtener reclamos PENDIENTES (solo para el Moderador)
  let pendingClaimsPromise = Promise.resolve([]); // Por defecto, un array vacío
  if (user.rol === 'MODERADOR') {
    pendingClaimsPromise = prisma.claim.findMany({
      where: { estado: 'PENDIENTE' },
      orderBy: { createdAt: 'asc' }, // Los más antiguos primero
      take: 5,
    });
  }

  // 5. Ejecutar ambas consultas en paralelo
  const [claims, pendingClaims] = await Promise.all([
    claimsPromise,
    pendingClaimsPromise,
  ]);

  return { claims, pendingClaims };
}


// --- FUNCIÓN PARA LA PÁGINA DE USUARIOS ---
export async function getUsersPageData() {
  try {
    // 1. Consultas para las tarjetas de estadísticas
    const moderadorCountPromise = prisma.user.count({
      where: { rol: 'MODERADOR', isApproved: true },
    });
    const externoCountPromise = prisma.user.count({
      where: { rol: 'EXTERNO', isApproved: true },
    });
    
    // 2. Consulta para la tabla de usuarios (Aprobados)
    const usersPromise = prisma.user.findMany({
      where: { isApproved: true },
      include: {
        area: { select: { nombre: true } },
      },
      orderBy: { nombre: 'asc' },
    });

    // 3. Consulta para los contadores de reclamos (Agrupados)
    const claimCountsPromise = prisma.claim.groupBy({
      by: ['asignadoAId', 'estado'],
      _count: { _all: true },
      where: { asignadoAId: { not: null } },
    });

    // --- ¡AQUÍ ESTÁ EL CAMBIO! ---
    // 4. Consulta para la actividad reciente (AHORA DESDE ACTIVITYLOG)
    const recentActivityPromise = prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' }, // La actividad más reciente primero
      take: 10, // Traemos las últimas 10 actividades
      include: {
        // Quién la hizo
        user: {
          select: { nombre: true, apellido: true },
        },
        // A qué reclamo se refiere
        claim: {
          select: { numero: true, categoria: true }, // Traemos el N° y categoría
        },
      },
    });
    // --- FIN DEL CAMBIO ---

    // 5. Consulta para los usuarios PENDIENTES de aprobación
    const pendingUsersPromise = prisma.user.findMany({
      where: { isApproved: false },
      include: {
        area: { select: { nombre: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    // 6. Ejecutamos TODAS las consultas en paralelo
    const [
      moderadorCount,
      externoCount,
      users,
      claimCounts,
      recentActivity, // <-- Esta variable ahora contiene los LOGS
      pendingUsers,
    ] = await Promise.all([
      moderadorCountPromise,
      externoCountPromise,
      usersPromise,
      claimCountsPromise,
      recentActivityPromise, // <-- Consulta actualizada
      pendingUsersPromise,
    ]);

    // 7. Procesamos los contadores
    const countsMap = claimCounts.reduce((acc, group) => {
      const userId = group.asignadoAId;
      const estado = group.estado;
      const count = group._count._all;

      if (!acc[userId]) {
        acc[userId] = { ASIGNADO: 0, EN_PROCESO: 0, RESUELTO: 0 };
      }
      if (estado in acc[userId]) {
        acc[userId][estado] = count;
      }
      return acc;
    }, {});

    // 8. Combinamos los usuarios con sus contadores
    const usersWithCounts = users.map((user) => ({
      ...user,
      counts: countsMap[user.id] || { ASIGNADO: 0, EN_PROCESO: 0, RESUELTO: 0 },
    }));

    // 9. Devolvemos todo
    return {
      stats: {
        moderadores: moderadorCount,
        externos: externoCount,
        activos: moderadorCount + externoCount,
      },
      users: usersWithCounts,
      activity: recentActivity, // <-- Esto ahora es el ActivityLog
      pendingUsers: pendingUsers,
    };

  } catch (error) {
    console.error('Error al obtener datos de usuarios:', error);
    return {
      stats: { moderadores: 0, externos: 0, activos: 0 },
      users: [],
      activity: [],
      pendingUsers: [],
    };
  }
}


// --- FUNCIÓN PARA LA BÚSQUEDA PÚBLICA ---
export async function getPublicClaimDetails(numero) {
  if (!numero) {
    return null;
  }

  try {
    const claim = await prisma.claim.findUnique({
      where: {
        numero: numero,
        NOT: { estado: 'ELIMINADO' } // <-- ¡FILTRO AÑADIDO!
      },
      include: {
        // Para "Área Asignada"
        asignadoA: {
          select: {
            area: {
              select: {
                nombre: true,
              },
            },
          },
        },
        // Para "Historial de Actividades"
        comentarios: {
          orderBy: {
            createdAt: 'asc',
          },
        },
        // Para "Creado por"
        createdBy: {
          select: {
            nombre: true,
            apellido: true,
          },
        },
        // ¡Incluimos el historial de logs también!
        activityLogs: {
          include: {
            user: {
              select: { nombre: true, apellido: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return claim; // Devuelve el reclamo (o null si no se encuentra)

  } catch (error) {
    console.error("Error al buscar reclamo público:", error);
    return null;
  }
}