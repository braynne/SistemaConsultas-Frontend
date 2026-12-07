# Documentación del Frontend Angular — SistemaConsultas

> **Grupo 1 · ProjectFramework** · Comisión 30 · Programación con Frameworks para Web
>
> Integrantes: **David Carrillo** (`davicq17`, autor del frontend y backend original), **Braynne Romero** (`braynne`, autor de esta documentación y del frontend Angular) y **Hellen Arrieta** (`vane2004`).

Este documento describe el frontend Angular del **SistemaConsultas**, la arquitectura, las decisiones tomadas, las pruebas realizadas, las limitaciones encontradas y el reparto del trabajo.

---

## 1. Introducción

El frontend del SistemaConsultas fue reescrito desde el cliente vanilla original hacia **Angular 22** (standalone, zoneless) como parte de la migración del proyecto a frameworks. El objetivo fue conservar la identidad visual del cliente original:

- Azul institucional: `#1e3c72`
- Amarillo: `#f1c40f`
- Fondo: `#f9fafc`

## 2. Arquitectura

### 2.1 Estructura de carpetas

```text
src/
├── environments/            # apiUrl por perfil (desarrollo / producción)
├── styles.css               # tema global portado del vanilla
└── app/
    ├── app.config.ts        # providers: router, HttpClient, locale es-CO
    ├── app.routes.ts        # rutas raíz (lazy)
    ├── app.ts               # shell con router-outlet
    ├── core/
    │   ├── guards/          # authGuard, publicGuard, roleGuard
    │   ├── interceptors/   # jwtInterceptor, errorInterceptor
    │   ├── layout/         # menu.ts + shell (cabecera, menú por rol)
    │   ├── models/          # ApiError
    │   ├── services/        # SessionService, AuthService, NotificacionesService
    │   └── utils/           # mensajeError, erroresPorCampo, etiquetas
    ├── models/              # DTOs y enums 1:1 con el backend
    ├── shared/              # componentes/pipes/directorivas reutilizables
    └── features/            # módulos lazy por recurso
```

### 2.2 Módulos lazy

Las rutas se cargan por feature con `loadChildren`:

- `auth` → login y registro
- `inicio`
- `solicitudes` → consultas, nueva solicitud, disponibilidad
- `usuarios`, `programas`, `modulos`, `sedes`, `bloques`, `recursos-fisicos`
- `comentarios`, `notificaciones`, `not-found`

### 2.3 Comunicación con el backend

- `HttpClient` con interceptores:
  - **JWT**: agrega `Authorization: Bearer <token>` y omite `/auth/**`.
  - **Errores**: 401 → cierra sesión e redirige al login; 403 → redirige al inicio.
- URL base por environment: desarrollo `http://localhost:8080`, producción la URL del backend desplegado.
- Contrato REST consumido: autenticación, usuarios, programas, módulos, sedes, bloques, recursos físicos, solicitudes, comentarios, notificaciones.

## 3. Decisiones de diseño

1. **Cliente web sin SSR (CSR)** — la app se sirve como estático en Vercel y consume el API por HTTP.
2. **Standalone** — sin `NgModule`; componentes, directivas, pipes y providers standalone.
3. **Zoneless + signals + OnPush** — estado de UI en `signal`/`computed` dentro de cada componente; sin `ChangeDetectorRef` manual.
4. **Sesión persistida** en `localStorage` (`sc_sesion`) con soporte de memoria.
5. **Tema global** en `styles.css`, sin CSS modules ni frameworks de UI (Tailwind solo en el aula).
6. **Locale `es-CO`** para fechas y moneda (`registerLocaleData`).

## 4. Temas tomados de los talleres (iubclass) aplicados al frontend

Basados en las sesiones `COM30` (S02, S03, S09, S10) del repositorio de referencia `iubclass`:

| Tema (sesión) | Aplicación en SistemaConsultas |
|---|---|
| **S02 · Signals y computed** | Listas y filtros con `signal` + `computed` (p. ej., solicitudes visibles con filtros de estado/prioridad). Leer signals con paréntesis: `{{ lista() }}`. |
| **S02 · `@for` y `track`** | Listados con `@for (item of lista(); track item.id)`; el `track` con identidad estable evita re-render incorrecto al filtrar. |
| **S03 · Control de flujo** | `@if` para mensajes condicionales (p. ej., total/umbral), `@switch` donde aplica. |
| **S03 · Pipes** | Pipes integrados (`currency`, `date`, `number`) y locales `es-CO`. |
| **S09 · Routing** | Rutas lazy, `routerLink`, `routerLinkActive`, `:id`, 404. |
| **S10 · HttpClient** | Servicios con `HttpClient` (fetch en Angular 22), estados de carga/error. |

## 5. Pruebas y casos de prueba

- **Build**: `ng build` correcto (presupuesto de inicial ~500 kB warn / 1 MB error; bundle inicial ~306 kB).
- **Unitarias**: suite de Vitest (`ng test`) — verificación del arranque de la app.
- **Integración API**: suite contra backend con emulación PGlite (112 checks) — contrato, autenticación, RBAC, CRUDs.
- **E2E/UI**: suite de Playwright adaptada a los datos sembrados (52 checks) — login, menús por rol, CRUD, flujo completo de solicitudes, disponibilidad, notificaciones.
- **Manual**: verificación de endpoints con curl contra backend local.

## 6. Limitaciones y dificultades

- Frontend **CSR** (sin SSR): justificado para despliegue estático + API separada.
- Sesión en `localStorage` (sin refresh tokens).
- Build/bundling: fue necesario ajustar TS a `NodeNext`/ESM para el deploy en serverless.
- Tema visual portado manualmente (CSS global) sin framework de UI.

## 7. Reparto del trabajo (Grupo 1 · ProjectFramework)

| Integrante | Responsabilidad |
|---|---|
| **David Carrillo** (`davicq17`) | Autor del frontend vanilla original y del backend original; base de la migración y contratos de datos. |
| **Braynne Romero** (`braynne`) | Implementación del frontend Angular standalone, integración con backend Hono, pruebas, preparación de deploy. |
| **Hellen Arrieta** (`vane2004`) | Contribuciones en la clase/talleres (`iubclass`) y trabajo colaborativo del grupo. |

> Nota: el reparto detallado por áreas (auth, dashboards, CRUDs, consultas, comentarios, notificaciones) se distribuyó durante las sesiones de desarrollo del frontend Angular.

## 8. Estado final

- Frontend Angular 22 standalone, zoneless, signals, standalone guards/interceptors/services.
- Build ✅ · tests ✅ · integración ✅ · UI ✅.
- Listo para deploy en Vercel (plan Hobby) junto al backend.
