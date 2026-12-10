import { Routes } from "@angular/router";

import { authGuard } from "@core/guards/auth.guard";
import { publicGuard } from "@core/guards/public.guard";
import { roleGuard } from "@core/guards/role.guard";
import { Rol } from "@models/enums/rol.enum";

const TODOS_LOS_ROLES = [Rol.ADMINISTRADOR, Rol.DOCENTE, Rol.ESTUDIANTE];

export const routes: Routes = [
	{
		path: "auth",
		canMatch: [publicGuard],
		loadChildren: () => import("@features/auth/auth.routes").then((m) => m.AUTH_ROUTES),
	},
	{
		path: "",
		canActivate: [authGuard],
		loadComponent: () =>
			import("@core/layout/shell/shell.component").then((m) => m.ShellComponent),
		children: [
			{ path: "", pathMatch: "full", redirectTo: "inicio" },
			{
				path: "inicio",
				title: "Inicio · SistemaConsultas",
				loadComponent: () =>
					import("@features/inicio/pages/inicio/inicio.page").then((m) => m.InicioPage),
			},
			{
				path: "solicitudes",
				canActivate: [roleGuard],
				data: { roles: TODOS_LOS_ROLES },
				loadChildren: () =>
					import("@features/solicitudes/solicitudes.routes").then(
						(m) => m.SOLICITUDES_ROUTES,
					),
			},
			{
				path: "disponibilidad",
				canActivate: [roleGuard],
				data: { roles: [Rol.ESTUDIANTE] },
				title: "Disponibilidad docente · SistemaConsultas",
				loadComponent: () =>
					import("@features/solicitudes/pages/disponibilidad/disponibilidad.page").then(
						(m) => m.DisponibilidadPage,
					),
			},
			{
				path: "usuarios",
				canActivate: [roleGuard],
				data: { roles: [Rol.ADMINISTRADOR] },
				loadChildren: () =>
					import("@features/usuarios/usuarios.routes").then((m) => m.USUARIOS_ROUTES),
			},
			{
				path: "programas",
				canActivate: [roleGuard],
				data: { roles: [Rol.ADMINISTRADOR] },
				loadChildren: () =>
					import("@features/programas/programas.routes").then((m) => m.PROGRAMAS_ROUTES),
			},
			{
				path: "modulos",
				canActivate: [roleGuard],
				data: { roles: [Rol.ADMINISTRADOR] },
				loadChildren: () =>
					import("@features/modulos/modulos.routes").then((m) => m.MODULOS_ROUTES),
			},
			{
				path: "sedes",
				canActivate: [roleGuard],
				data: { roles: [Rol.ADMINISTRADOR] },
				loadChildren: () =>
					import("@features/sedes/sedes.routes").then((m) => m.SEDES_ROUTES),
			},
			{
				path: "bloques",
				canActivate: [roleGuard],
				data: { roles: [Rol.ADMINISTRADOR] },
				loadChildren: () =>
					import("@features/bloques/bloques.routes").then((m) => m.BLOQUES_ROUTES),
			},
			{
				path: "recursos-fisicos",
				canActivate: [roleGuard],
				data: { roles: [Rol.ADMINISTRADOR] },
				loadChildren: () =>
					import("@features/recursos-fisicos/recursos-fisicos.routes").then(
						(m) => m.RECURSOS_FISICOS_ROUTES,
					),
			},
			{
				path: "notificaciones",
				canActivate: [roleGuard],
				data: { roles: TODOS_LOS_ROLES },
				loadChildren: () =>
					import("@features/notificaciones/notificaciones.routes").then(
						(m) => m.NOTIFICACIONES_ROUTES,
					),
			},
		],
	},
	{
		path: "no-autorizado",
		title: "Acceso no autorizado · SistemaConsultas",
		loadComponent: () =>
			import("@features/no-autorizado/pages/no-autorizado/no-autorizado.page").then(
				(m) => m.NoAutorizadoPage,
			),
	},
	{
		path: "**",
		title: "Página no encontrada · SistemaConsultas",
		loadComponent: () =>
			import("@features/not-found/pages/not-found/not-found.page").then(
				(m) => m.NotFoundPage,
			),
	},
];
