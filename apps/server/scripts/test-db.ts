import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

process.loadEnvFile?.();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new TypeError('DATABASE_URL is required');
}

const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
});

async function main() {
    await prisma.$queryRaw`SELECT 1`;
    console.log('Database connection successful');
}

void main()
    .catch((error: unknown) => {
        console.error('Database connection failed', error);
        process.exitCode = 1;
    })
    .finally( async () => {
        await prisma.$disconnect();
    });
