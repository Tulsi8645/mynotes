// db.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function connectToDb() {
  try {
    await prisma.$connect();
    console.log('DB connected');
  } catch (error) {
    console.error('DB connection failed:', error);
  }
}

connectToDb();

module.exports = { prisma };