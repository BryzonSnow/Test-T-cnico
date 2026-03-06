# Task Management API - NestJS Senior Backend Test

Este repositorio contiene la solución al test técnico para el rol de Desarrollador Backend Senior. La aplicación es una API RESTful construida con **NestJS**, **Prisma ORM** y **PostgreSQL** para la gestión integral de tareas.

## Estructura del Repositorio

Para facilitar la evaluación, el repositorio cumple con la estructura solicitada:

- `src/` y `prisma/`: Código fuente de la API y esquema de base de datos.
- `answers.md`: Respuestas a las preguntas teóricas y análisis de debugging (Partes 1 y 2).
- `architecture.md`: Decisiones técnicas y diseño de escalabilidad (Parte 4).
- `.env.example`: Plantilla de variables de entorno.
- `src/**/*.spec.ts`: Tests automatizados unitarios utilizando Jest.

## Requisitos Previos

Antes de ejecutar el proyecto, asegúrate de tener instalado:
- Node.js (v18 o superior)
- npm o yarn
- Una instancia de PostgreSQL ejecutándose (o una URL de conexión en la nube como Supabase/Neon).

## Instalación y Configuración

**1. Clonar el repositorio e instalar dependencias:**
```bash
git clone https://github.com/BryzonSnow/Test-T-cnico
cd Test-T-cnico
npm install
```
**2. Configurar Variables de Entorno:**
Copia el archivo de ejemplo para crear tu configuración local:
```bash
cp .env.example .env
```
Abre el archivo .env y reemplaza los valores de DATABASE_URL y DIRECT_URL con tus credenciales de PostgreSQL.

**3. Sincronizar la Base de Datos:**
Genera el cliente de Prisma y sincroniza el esquema con tu base de datos:
```bash
npx prisma db push
```

## Ejecución del Proyecto
Para levantar el servidor en entorno de desarrollo, ejecuta:
```bash
npm run start:dev
```
La API estará disponible en http://localhost:3000.

## Testing
El proyecto incluye una suite de pruebas unitarias para aislar y validar la lógica de negocio y los controladores. Para ejecutar los tests con Jest:
```bash
npm run test
```

## Endpoints Principales
La API expone los siguientes endpoints (todos bajo el prefijo `/api/v1`):

- `POST /api/v1/tasks` - Crea una nueva tarea.
- `GET /api/v1/tasks` - Lista todas las tareas (soporta filtros `?status=` y `?priority=`).
- `GET /api/v1/tasks/:id` - Obtiene el detalle de una tarea específica.
- `PATCH /api/v1/tasks/:id` - Actualiza los datos de una tarea.
- `PATCH /api/v1/tasks/:id/status` - Modifica únicamente el estado de una tarea.
- `DELETE /api/v1/tasks/:id` - Elimina una tarea.
