const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

try {
  const prisma = new PrismaClient({
    url: process.env.DATABASE_URL
  });
  prisma.$connect()
    .then(() => {
      console.log('Connected directly to DB!');
      process.exit(0);
    })
    .catch(e => {
      console.error('ERROR MESSAGE:', e.message);
      process.exit(1);
    });
} catch(e) {
  console.error("SYNC INIT ERROR:", e.message);
}
