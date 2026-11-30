# EventPass - Proyecto Final DAWA 2026

Plataforma Full-Stack para la gestión de eventos académicos y emisión de pases digitales en PDF mediante Streams.

## Cobertura de Módulos del Curso
- **Módulos 1, 2, 4 y 5:** Backend modularizado en Node.js + Express.js con API RESTful (`/api/auth`, `/api/eventos`).
- **Módulo 3 (Archivos y Streams):** Generación dinámica de pases en PDF con `pdfkit` canalizados mediante `doc.pipe(res)`.
- **Módulo 6:** Persistencia en MongoDB con Mongoose (`User`, `Event`).
- **Módulos 7 y 13:** Autenticación con JWT, Google Identity Services (`/api/auth/google`), encriptación `bcryptjs` y protección de rutas mediante `middleware.js` en Next.js.
- **Módulos 9, 10, 11 y 14:** Frontend en Next.js (App Router), rutas dinámicas (`/eventos/[id]`), Tailwind CSS, `next/image` y `generateMetadata` para SEO.
- **Módulo 12:** API Route Handler integrada (`/api/validar`) para verificación de códigos de pase.
- **Módulos 8 y 15:** Variables de entorno, CORS y despliegue separado (Render + Vercel).

## Instrucciones de Ejecución Local

### 1. Backend
```bash
cd backend
cp .env.example .env
# Configura tu MONGO_URI y GOOGLE_CLIENT_ID en el archivo .env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.local.example .env.local
# Configura NEXT_PUBLIC_GOOGLE_CLIENT_ID en .env.local
npm install
npm run dev
```
