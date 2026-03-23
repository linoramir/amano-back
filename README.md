# Amano Back

Backend del proyecto Amano — API REST con NestJS, Prisma y MongoDB.

## Requisitos previos

- **Node.js** 20.x o superior
- **npm** (viene con Node)
- **MongoDB**: Atlas (cloud) o local

> MongoDB local no es necesario si usas MongoDB Atlas.

---

## Inicio rápido

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto (copia de `.env.example` si existe, o créalo manualmente):

```env
# Base de datos (MongoDB Atlas o local)
DATABASE_URL="mongodb+srv://usuario:password@cluster.mongodb.net/amano?retryWrites=true&w=majority"

# Puerto del servidor
PORT=3000

# CORS: URL del frontend
CORS_ORIGIN="http://localhost:5173"

# JWT (para auth, cambiar en producción)
JWT_SECRET="tu-secreto-super-seguro"
```

> **Importante:** El archivo `.env` no se sube a git. Cada desarrollador debe crear el suyo con sus credenciales.

### 3. Generar el cliente de Prisma

```bash
npm run prisma:generate
```

### 4. Sincronizar el esquema con la base de datos

```bash
npm run prisma:push
```

### 5. Iniciar el servidor

```bash
npm run start:dev
```

La API estará disponible en **http://localhost:3000/api**.

---

## Estructura del proyecto

```
amano-back/
├── prisma/
│   ├── schema.prisma      # Modelos de la base de datos
│   ├── prisma.service.ts  # Servicio Prisma para NestJS
│   └── prisma.module.ts
├── src/
│   ├── main.ts            # Entrada, CORS, prefijo /api
│   ├── app.module.ts
│   └── ...
├── .env                   # Variables de entorno (no commitear)
├── .env.example           # Plantilla para .env
├── prisma.config.ts       # Configuración de Prisma CLI
└── package.json
```

---

## Comandos disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run start:dev` | Servidor en modo desarrollo (watch) |
| `npm run start` | Servidor normal |
| `npm run start:prod` | Servidor en producción |
| `npm run build` | Compilar para producción |
| `npm run prisma:generate` | Generar cliente Prisma |
| `npm run prisma:push` | Sincronizar esquema con MongoDB |
| `npm run prisma:studio` | Abrir Prisma Studio (visor de DB) |
| `npm run lint` | Ejecutar ESLint |

---

## Base de datos: MongoDB Atlas

Este proyecto usa **MongoDB Atlas** (cloud). No hace falta instalar MongoDB local.

### Si eres nuevo en el equipo

1. Pide al líder del proyecto la **URI de conexión** o credenciales para crear tu usuario en Atlas.
2. Crea tu archivo `.env` con tu `DATABASE_URL`.
3. Ejecuta `npm run prisma:push` para crear/sincronizar las colecciones.

### Usar MongoDB local (opcional)

Si prefieres una base de datos local:

```env
DATABASE_URL="mongodb://localhost:27017/amano"
```

Necesitas MongoDB instalado y corriendo:

```bash
# Con Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# O con Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

---

## Errores frecuentes y soluciones

### `ECONNREFUSED 127.0.0.1:27017`

MongoDB no está corriendo o la URI apunta a `localhost`. Si usas Atlas, revisa que `DATABASE_URL` tenga la URI de Atlas (empieza con `mongodb+srv://`).

### `Environment variable not found: DATABASE_URL`

No existe `.env` o no tiene `DATABASE_URL`. Crea `.env` con el contenido de la sección "Configurar variables de entorno".

### `Prisma schema validation` o errores de Prisma

Ejecuta:

```bash
npm run prisma:generate
```

### CORS bloqueando peticiones desde el frontend

Comprueba que `CORS_ORIGIN` en `.env` coincida con la URL del frontend (por defecto `http://localhost:5173` para Vite).

### La contraseña de MongoDB tiene caracteres especiales

Si la contraseña incluye `@`, `#`, `%`, etc., codifícala para URL. Por ejemplo: `@` → `%40`, `#` → `%23`.

---

## API

- **Prefijo global:** `/api`
- **Ejemplo:** `GET http://localhost:3000/api` (cuando haya rutas definidas)

---

## Tecnologías

- NestJS 11
- Prisma 6 (ORM)
- MongoDB
- TypeScript
- dotenv
