import { Routes } from "@angular/router";

import { roleGuard } from "@core/guards/role.guard";
import { Rol } from "@models/enums/rol.enum";

export const SOLICITUDES_ROUTES: Routes = [
	{
		path: "",
		title: "Consultas · SistemaConsultas",
		loadComponent: () =>
			import("./pages/solicitudes/solicitudes.page").then((m) => m.SolicitudesPage),
	},
	{
		path: "nueva",
		canActivate: [roleGuard],
		data: { roles: [Rol.ESTUDIANTE] },
		title: "Solicitar consulta · SistemaConsultas",
		loadComponent: () =>
			import("./pages/nueva-solicitud/nueva-solicitud.page").then(
				(m) => m.NuevaSolicitudPage,
			),
	},
	{
		path: ":id",
		title: "Detalle de consulta · SistemaConsultas",
		loadComponent: () =>
			import("./pages/solicitud-detalle/solicitud-detalle.page").then(
				(m) => m.SolicitudDetallePage,
			),
	},
];
