process.env.NODE_ENV = 'test';
process.env.PORT = '5001';
process.env.DATABASE_URL = 'postgresql://docmind:docmind@localhost:5432/docmind';
process.env.JWT_SECRET = 'test-jwt-secret-key-at-least-32-chars-long';
process.env.COOKIE_SECRET = 'test-cookie-secret-key-at-least-32-chars';
process.env.FRONTEND_URL = 'http://localhost:3000';
