# SistemaConsultas · Frontend (Angular)

Cliente web de SistemaConsultas migrado del cliente vanilla (`SistemaConsultas/Frontend`) a Angular 22 standalone. Conserva la misma identidad visual: azul `#1e3c72`, amarillo `#f1c40f` y fondo `#f9fafc`.

## Requisitos

- Node.js 26 o superior (probado con 26.13.1) y npm.
- Backend de SistemaConsultas ([SistemaConsultas-Backend](https://github.com/davicq17/SistemaConsultas-Backend)) corriendo en `http://localhost:8080`: Node.js + Hono sobre PostgreSQL.

## Comandos

```bash
npm install      # instalar dependencias
npm start        # servidor de desarrollo en http://localhost:4200
npm run build    # compilar para producción
npm test         # pruebas unitarias (Vitest)
```

## Configuración de la API

- `src/environments/environment.ts` → desarrollo (`apiUrl: "http://localhost:8080"`).
- `src/environments/environment.prod.ts` → producción (`apiUrl: "https://sistemaconsultas-backend.vercel.app"`). El build de producción lo sustituye automáticamente (`fileReplacements` en `angular.json`).

Los servicios nunca escriben URLs absolutas: siempre parten de `environment.apiUrl`.

## Backend

El API de SistemaConsultas está implementado en **Node.js + Hono** con **PostgreSQL**. Expone el mismo contrato REST que consume este cliente: autenticación con JWT (`Authorization: Bearer <token>`) y respuestas JSON con los DTO que viven en `src/app/models`.

| Recurso          | Rutas principales                                                                                                                                                                                                     |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Autenticación    | `POST /auth/register`, `POST /auth/login`, `POST /auth/forgot-password`, `POST /auth/reset-password`                                                                                                                  |
| Usuarios         | `GET /usuarios`, `GET /usuarios/{id}`, `POST /usuarios`, `PUT /usuarios/{id}`, `DELETE /usuarios/{id}`                                                                                                                |
| Programas        | `GET/POST /programas`, `GET/PUT/DELETE /programas/{id}`                                                                                                                                                               |
| Módulos          | `GET/POST /modulos`, `GET/PUT/DELETE /modulos/{id}`                                                                                                                                                                   |
| Sedes            | `GET/POST /sedes`, `GET/PUT/DELETE /sedes/{id}`                                                                                                                                                                       |
| Bloques          | `GET/POST /bloques`, `GET/PUT/DELETE /bloques/{id}`                                                                                                                                                                   |
| Recursos físicos | `GET/POST /recursos-fisicos`, `GET/PUT/DELETE /recursos-fisicos/{id}`                                                                                                                                                 |
| Solicitudes      | `GET/POST /solicitudes-consultas`, `GET/PUT /solicitudes-consultas/{id}`, `PATCH /solicitudes-consultas/{id}/estado`, `PATCH /solicitudes-consultas/{id}/recurso-fisico`, `PATCH /solicitudes-consultas/{id}/docente` |
| Comentarios      | `POST /comentarios`, `GET /comentarios/{id}`, `GET /comentarios/solicitud/{solicitudId}`, `PUT /comentarios/{id}`                                                                                                     |
| Notificaciones   | `GET /notificaciones`, `GET /notificaciones/no-leidas/count`, `PATCH /notificaciones/{id}/leer`                                                                                                                       |

La URL de desarrollo por defecto es `http://localhost:8080`; si el backend Hono se levanta en otro puerto, basta con ajustar `apiUrl` en `src/environments/environment.ts`. El CORS del backend permite el origen del servidor de desarrollo de Angular (`http://localhost:4200`). En producción el backend se despliega en Vercel con el plan Hobby (gratuito) y el frontend consume su URL pública.

## Estructura

```text
src/
├── environments/            # apiUrl por perfil
├── styles.css               # tema global portado del vanilla
└── app/
    ├── app.config.ts        # router + HttpClient + interceptores + locale es-CO
    ├── app.routes.ts        # rutas raíz (lazy)
    ├── core/
    │   ├── guards/          # authGuard, publicGuard, roleGuard
    │   ├── interceptors/    # jwtInterceptor, errorInterceptor
    │   ├── layout/          # menu.ts + shell (cabecera, menú por rol)
    │   ├── models/          # ApiError
    │   ├── services/        # SessionService, AuthService, NotificacionesService
    │   └── utils/           # mensajeError, erroresPorCampo, etiquetas
    ├── models/              # DTOs y enums 1:1 con el backend
    ├── shared/              # componentes/directivas/pipes reutilizables
    └── features/            # módulos lazy por recurso
        ├── auth/            # login y registro
        ├── inicio/          # panel de bienvenida con accesos rápidos
        ├── solicitudes/     # consultas, nueva solicitud, disponibilidad
        ├── usuarios/        # gestión de usuarios (admin)
        ├── programas/       # CRUD de programas académicos
        ├── modulos/         # CRUD de módulos
        ├── sedes/           # CRUD de sedes
        ├── bloques/         # CRUD de bloques
        ├── recursos-fisicos/# CRUD de recursos físicos
        ├── comentarios/     # modelo y servicio (usado dentro de solicitudes)
        ├── notificaciones/  # bandeja del usuario
        └── not-found/
```

## Despliegue (Vercel, plan Hobby — gratuito)

El frontend se puede desplegar en **Vercel** con el plan **Hobby** (gratuito):

- Se usa el preset de framework `angular` con el output `dist/sistemaconsultas/browser`.
- El `vercel.json` incluye un rewrite de la ruta raíz (`/(.*)`) a `index.html`, necesario para que las rutas tipo `/programas`, `/auth/login` o `/inicio` sirvan el `index.html` (SPA).
- La URL del backend se configura en `src/environments/environment.prod.ts` (`apiUrl`) con el dominio del backend desplegado (por ejemplo `https://sistemaconsultas-backend.vercel.app`).

Pasos:

```bash
npm run build
vercel        # o: vercel deploy --prod
```

## Estado actual

Aplicación funcional:

- Proyecto Angular 22 standalone (sin `NgModule`), zoneless, con `strict` y `strictTemplates`.
- Estilos globales portados del cliente vanilla (login, registro, cabecera, menú, tablas, filtros, formularios, botones, modales y responsive).
- Sesión persistida en `localStorage` (`sc_sesion`) mediante `SessionService`.
- Login, registro y recuperación de contraseña conectados al backend.
- Cascarón autenticado con menú por rol (administrador, docente, estudiante) y guardas de ruta.
- CRUD de programas, módulos, sedes, bloques y recursos físicos (alta, edición y desactivación).
- Gestión de usuarios (edición, desactivación y alta mediante `POST /usuarios`).
- Consultas: filtros por estado/prioridad, detalle, cambio de estado (docente/estudiante), asignación de recurso y reasignación de docente (administrador), y comentarios durante `EN_PROCESO`.
- Solicitud de consulta y consulta de disponibilidad docente para estudiantes.
- Bandeja de notificaciones con filtro de no leídas, marcado como leída y contador en el menú.
- Interceptores JWT (omite `/auth/**`) y de errores (401 → login, 403 → inicio).
- Locale `es-CO` para fechas y números.

## Formato

El código respeta `.editorconfig`: tabulaciones, comillas dobles y sin espacios al final de línea. Prettier está configurado en `.prettierrc` con los mismos criterios.
