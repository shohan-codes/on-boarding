import 'reflect-metadata';

process.env.DATABASE_URL ??=
    'postgresql://postgres:postgres@localhost:5432/app_test?schema=public';

process.env.JWT_SECRET ??= 'test-secret-that-is-long-enough-for-local-tests';
