import { Routes } from "@angular/router";

export const NOTIFICACIONES_ROUTES: Routes = [
	{
		path: "",
		title: "Notificaciones · SistemaConsultas",
		loadComponent: () =>
			import("./pages/notificaciones/notificaciones.page").then((m) => m.NotificacionesPage),
	},
];
