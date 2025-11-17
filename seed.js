// seed.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const areas = [
  'Luminarias',
  'Espacios Verdes',
  'Obras Públicas',
  'Servicios Públicos',
  'Señalización',
  'Otro',
];

async function main() {
  console.log('Empezando a sembrar áreas...');
  for (const nombre of areas) {
    await prisma.area.upsert({
      where: { nombre: nombre },
      update: {},
      create: {
        nombre: nombre,
      },
    });
  }
  console.log('¡Seeding de áreas completado!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });