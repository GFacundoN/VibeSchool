# VibeSchool - Sistema de Gestión Educativa

Una plataforma moderna para gestionar cohortes, cursos, estudiantes y tareas construida con Next.js 14, TypeScript, Tailwind CSS, shadcn/ui y Prisma, **integrada con Google Classroom**.

## 🚀 Características

- **Integración con Google Classroom**: Sincronización automática de cursos, estudiantes y tareas
- **Autenticación OAuth**: Inicio de sesión seguro con Google
- **Gestión de Cohortes**: Organiza estudiantes en grupos
- **Administración de Cursos**: Crea y gestiona cursos vinculados a cohortes
- **Sistema de Usuarios**: Roles diferenciados (Estudiante, Profesor, Coordinador)
- **Tareas y Entregas**: Seguimiento completo del progreso académico
- **Interfaz Moderna**: UI responsiva con shadcn/ui y Tailwind CSS
- **Base de Datos Robusta**: PostgreSQL con Prisma ORM

## 🛠️ Stack Tecnológico

- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript
- **Base de Datos**: PostgreSQL
- **ORM**: Prisma
- **Autenticación**: NextAuth.js con Google OAuth
- **APIs**: Google Classroom API
- **Estilos**: Tailwind CSS
- **Componentes UI**: shadcn/ui
- **Iconos**: Lucide React

## 📋 Prerequisitos

- Node.js 18+ 
- PostgreSQL 12+
- npm o yarn
- **Cuenta de Google Cloud Platform** (para Google Classroom API)

## 🔧 Configuración de Google Cloud Platform

Antes de instalar la aplicación, necesitas configurar Google OAuth:

### 1. Crear un Proyecto en Google Cloud Console

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita las siguientes APIs:
   - Google Classroom API
   - Google+ API (para autenticación)

### 2. Configurar OAuth 2.0

1. Ve a **APIs & Services > Credentials**
2. Clic en **Create Credentials > OAuth 2.0 Client ID**
3. Selecciona **Web application**
4. Configura las URIs autorizadas:
   - **Authorized JavaScript origins**: `http://localhost:3000`
   - **Authorized redirect URIs**: `http://localhost:3000/api/auth/callback/google`
5. Guarda el **Client ID** y **Client Secret**

### 3. Configurar Scopes de Google Classroom

La aplicación requiere los siguientes permisos:
- `https://www.googleapis.com/auth/classroom.courses.readonly`
- `https://www.googleapis.com/auth/classroom.rosters.readonly`
- `https://www.googleapis.com/auth/classroom.coursework.students.readonly`
- `https://www.googleapis.com/auth/classroom.student-submissions.students.readonly`

## 🚀 Instalación

1. **Clona el repositorio**
   ```bash
   git clone <repository-url>
   cd vibeschool
   ```

2. **Instala las dependencias**
   ```bash
   npm install
   ```

3. **Configura las variables de entorno**
   ```bash
   cp .env.example .env
   ```
   
   Edita `.env` con tus configuraciones:
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/vibeschool?schema=public"
   
   # NextAuth.js
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="tu-clave-secreta-muy-segura"
   
   # Google OAuth (obtenidos de Google Cloud Console)
   GOOGLE_CLIENT_ID="tu-google-client-id"
   GOOGLE_CLIENT_SECRET="tu-google-client-secret"
   ```

4. **Configura la base de datos**
   ```bash
   # Genera el cliente de Prisma
   npm run prisma:generate
   
   # Aplica el esquema a la base de datos
   npm run db:push
   ```

5. **Inicia el servidor de desarrollo**
   ```bash
   npm run dev
   ```

   La aplicación estará disponible en [http://localhost:3000](http://localhost:3000)

## 📊 Esquema de Base de Datos

### Modelos Principales

- **Cohort**: Grupos de estudiantes
- **Course**: Cursos vinculados a cohortes (sincronizados desde Google Classroom)
- **User**: Usuarios del sistema (estudiantes, profesores, coordinadores)
- **Enrollment**: Inscripciones de usuarios en cursos
- **Assignment**: Tareas asignadas a cursos (sincronizadas desde Google Classroom)
- **Submission**: Entregas de tareas por estudiantes (sincronizadas desde Google Classroom)

### Roles de Usuario

- `STUDENT`: Estudiante
- `TEACHER`: Profesor (rol por defecto para usuarios que se autentican con Google)
- `COORDINATOR`: Coordinador

### Estados de Entrega

- `TURNED_IN`: Entregado
- `LATE`: Tardío
- `MISSING`: Faltante
- `RESUBMITTED`: Reenviado

## 🔄 Sincronización con Google Classroom

### Funcionalidades de Sincronización

1. **Cursos**: Importa automáticamente todos los cursos activos del profesor
2. **Estudiantes**: Sincroniza la lista de estudiantes de cada curso
3. **Tareas**: Importa todas las tareas asignadas en cada curso
4. **Entregas**: Sincroniza el estado de las entregas de los estudiantes

### Cómo Sincronizar

1. **Inicia sesión** con tu cuenta de Google (debe tener acceso a Google Classroom)
2. Ve a **Sincronizar con Google Classroom** desde el menú de usuario
3. Selecciona los cursos que deseas sincronizar
4. La sincronización se ejecutará automáticamente

### API Endpoints

- `GET /api/sync/google-classroom` - Obtiene cursos disponibles
- `POST /api/sync/google-classroom` - Ejecuta sincronización
  - `action: "sync-courses"` - Sincroniza solo cursos
  - `action: "sync-complete-course"` - Sincronización completa de un curso

## 🎯 Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Inicia el servidor de desarrollo

# Construcción
npm run build        # Construye la aplicación para producción
npm run start        # Inicia el servidor de producción

# Base de datos
npm run prisma:generate  # Genera el cliente de Prisma
npm run db:push         # Aplica cambios del esquema a la DB
npm run db:migrate      # Crea y aplica migraciones
npm run db:studio       # Abre Prisma Studio

# Linting
npm run lint        # Ejecuta ESLint
```

## 🏗️ Estructura del Proyecto

```
src/
├── app/                    # App Router de Next.js
│   ├── api/               # API Routes
│   │   ├── auth/          # NextAuth endpoints
│   │   └── sync/          # Sincronización con Google
│   ├── globals.css        # Estilos globales
│   ├── layout.tsx         # Layout principal
│   └── page.tsx           # Página de inicio
├── components/            # Componentes React
│   ├── ui/               # Componentes de shadcn/ui
│   ├── navbar.tsx        # Barra de navegación
│   └── session-provider.tsx # Proveedor de sesión
└── lib/                  # Utilidades y configuraciones
    ├── auth.ts           # Configuración de NextAuth
    ├── db.ts             # Cliente de Prisma
    ├── google-classroom.ts # Utilidades de Google Classroom
    └── utils.ts          # Funciones utilitarias

prisma/
└── schema.prisma         # Esquema de la base de datos
```

## 🔧 Configuración Adicional

### shadcn/ui

El proyecto está configurado para usar shadcn/ui. Para agregar nuevos componentes:

```bash
npx shadcn-ui@latest add [component-name]
```

### Prisma Studio

Para explorar y editar datos visualmente:

```bash
npm run db:studio
```

## 🚀 Despliegue

### Vercel (Recomendado)

1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno en el dashboard de Vercel
3. **Importante**: Actualiza las URIs autorizadas en Google Cloud Console con tu dominio de producción
4. Despliega automáticamente

### Variables de Entorno para Producción

```env
DATABASE_URL="your-production-database-url"
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="your-production-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

## 🔒 Seguridad

- **OAuth 2.0**: Autenticación segura con Google
- **Tokens de acceso**: Manejo seguro de tokens para APIs
- **Variables de entorno**: Credenciales nunca expuestas en el código
- **Validación de sesión**: Verificación de permisos en cada request

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🆘 Soporte

Si tienes problemas o preguntas:

1. Revisa la documentación de [Google Classroom API](https://developers.google.com/classroom)
2. Consulta la documentación de [NextAuth.js](https://next-auth.js.org/)
3. Busca en los issues existentes
4. Crea un nuevo issue si es necesario

---

Desarrollado con ❤️ para la comunidad educativa

# VibeSchool - Complemento para Google Classroom

Una aplicación web complementaria a Google Classroom que proporciona seguimiento de progreso, comunicación clara y métricas ágiles para organizaciones educativas como Semillero Digital.

## ⚠️ Importante

**Esta aplicación es complementaria a Google Classroom, NO un reemplazo.**

- **Solo lectura**: No permite crear, editar o eliminar tareas
- **Visualización**: Enfocada en métricas y seguimiento de progreso
- **Deep-links**: Todas las acciones críticas redirigen a Google Classroom

## 🚀 Características

### Para Coordinadores
- **Dashboard ejecutivo** con KPIs de entregas a tiempo, tardías y faltantes
- **Filtros avanzados** por cohorte, profesor y semana
- **Estudiantes en riesgo** con alertas automáticas
- **Métricas por cohorte** con visualización detallada
- **Sistema de recordatorios** (email/Telegram)

### Para Profesores
- **Vista de cursos** con matriz estudiante×tareas
- **Chips de estado** (Entregado, Atrasado, Faltante, Reentrega)
- **Agenda integrada** con Google Calendar
- **Deep-links** a cada tarea en Classroom

### Para Estudiantes
- **Lista consolidada** de tareas de todos los cursos
- **Ordenamiento por fecha** de entrega
- **Gráfico de progreso** personal
- **Botones directos** para entregar en Classroom

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Base de datos**: PostgreSQL con Prisma ORM
- **Autenticación**: NextAuth.js con Google OAuth
- **UI**: shadcn/ui + Tailwind CSS
- **Gráficos**: Recharts
- **Iconos**: Lucide React

## 📋 Requisitos Previos

- Node.js 18+
- PostgreSQL
- Cuenta de Google Cloud Console
- Google Classroom con cursos activos

## 🔧 Setup Local

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd vibeschool
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar Google OAuth

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita las siguientes APIs:
   - Google Classroom API
   - Google Calendar API
   - Google People API

4. Ve a "Credenciales" → "Crear credenciales" → "ID de cliente OAuth 2.0"
5. Configura el tipo de aplicación como "Aplicación web"
6. Agrega las URIs de redirección:
   - `http://localhost:3000/api/auth/callback/google` (desarrollo)
   - `https://tu-dominio.com/api/auth/callback/google` (producción)

7. Configura los scopes requeridos (solo lectura):
   - `https://www.googleapis.com/auth/classroom.courses.readonly`
   - `https://www.googleapis.com/auth/classroom.rosters.readonly`
   - `https://www.googleapis.com/auth/classroom.coursework.students.readonly`
   - `https://www.googleapis.com/auth/classroom.student-submissions.students.readonly`
   - `https://www.googleapis.com/auth/calendar.readonly`

### 4. Variables de entorno

Crea un archivo `.env.local`:

```env
# Database
DATABASE_URL="postgresql://usuario:password@localhost:5432/vibeschool"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="tu-secret-super-seguro-aqui"

# Google OAuth
GOOGLE_CLIENT_ID="tu-client-id.googleusercontent.com"
GOOGLE_CLIENT_SECRET="tu-client-secret"
```

### 5. Configurar base de datos

```bash
# Generar cliente Prisma
npm run prisma:generate

# Aplicar migraciones
npm run db:migrate

# (Opcional) Abrir Prisma Studio
npm run db:studio
```

### 6. Ejecutar en desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 🚀 Deploy en Vercel

### 1. Preparar el proyecto

```bash
# Build local para verificar
npm run build
```

### 2. Configurar Vercel

1. Conecta tu repositorio a Vercel
2. Configura las variables de entorno en el dashboard de Vercel
3. Actualiza `NEXTAUTH_URL` con tu dominio de producción
4. Actualiza las URIs de redirección en Google Cloud Console

### 3. Deploy

```bash
# Deploy automático al hacer push a main
git push origin main
```

## 📊 Uso de la Aplicación

### Primer uso

1. **Selecciona tu rol** en la página de inicio
2. **Autentica con Google** usando tu cuenta educativa
3. **Sincroniza datos** desde Google Classroom
4. **Explora las métricas** según tu rol

### Sincronización de datos

La app incluye endpoints para sincronizar:

- **Cursos**: `/api/sync/courses`
- **Estudiantes y profesores**: `/api/sync/roster`
- **Tareas**: `/api/sync/assignments`
- **Entregas**: `/api/sync/submissions`

### Métricas disponibles

- **% entregas a tiempo** por cohorte
- **Estudiantes en riesgo** (>2 tareas atrasadas o <50% asistencia)
- **Profesor → cantidad** de clases/cursos
- **Progreso individual** por estudiante

## 🔒 Seguridad y Permisos

### Scopes de solo lectura
La aplicación utiliza únicamente scopes de **solo lectura**:
- No puede crear, modificar o eliminar contenido
- No puede calificar trabajos
- No puede enviar mensajes o anuncios

### Datos almacenados
- Información básica de usuarios (email, nombre, avatar)
- Estructura de cursos y cohortes
- Estados de entregas (sin contenido)
- Fechas de vencimiento

## 🔗 Deep-links a Classroom

Todos los elementos accionables incluyen botones "Abrir en Classroom":
- **Tareas**: Link directo a la tarea en Classroom
- **Entregas**: Link a la página de entrega del estudiante
- **Cursos**: Link al curso en Classroom

## 📧 Sistema de Notificaciones (Opcional)

### Endpoint de digest

```bash
POST /api/digest/run
```

Compila y envía resúmenes por usuario:
- Tareas próximas (24h)
- Tareas atrasadas
- Recordatorios personalizados

### Integración con servicios externos
- **Email**: Configurar SMTP
- **Telegram**: Bot API
- **WhatsApp**: WhatsApp Business API

## 🛠️ Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Build de producción
npm run build
npm run start

# Base de datos
npm run prisma:generate    # Generar cliente
npm run db:push           # Push schema sin migración
npm run db:migrate        # Crear y aplicar migración
npm run db:studio         # Abrir Prisma Studio

# Linting
npm run lint
```

## 📁 Estructura del Proyecto

```
src/
├── app/                  # App Router (Next.js 14)
│   ├── api/             # API Routes
│   │   ├── sync/        # Sincronización con Classroom
│   │   ├── metrics/     # Métricas y KPIs
│   │   └── auth/        # Autenticación
│   ├── dashboard/       # Dashboard coordinador
│   ├── teacher/         # Vista profesor
│   ├── student/         # Vista estudiante
│   └── page.tsx         # Landing page
├── components/          # Componentes reutilizables
│   └── ui/             # shadcn/ui components
├── lib/                # Utilidades
│   ├── auth.ts         # Configuración NextAuth
│   ├── db.ts           # Cliente Prisma
│   └── utils.ts        # Helpers
└── middleware.ts       # Protección de rutas
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 🆘 Soporte

Si encuentras problemas:

1. **Revisa los logs** de la aplicación
2. **Verifica los permisos** de Google Classroom
3. **Confirma las variables** de entorno
4. **Abre un issue** en GitHub con detalles del error

## 🔄 Recordatorio

**La app es complementaria, no reemplaza Classroom. Todas las acciones críticas redirigen vía deep-link.**
