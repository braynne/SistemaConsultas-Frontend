import { Routes } from "@angular/router";

export const SEDES_ROUTES: Routes = [
	{
		path: "",
		title: "Sedes · SistemaConsultas",
		loadComponent: () => import("./pages/sedes/sedes.page").then((m) => m.SedesPage),
	},
];
