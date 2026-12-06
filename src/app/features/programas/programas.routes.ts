import { Routes } from "@angular/router";

export const PROGRAMAS_ROUTES: Routes = [
	{
		path: "",
		title: "Programas · SistemaConsultas",
		loadComponent: () =>
			import("./pages/programas/programas.page").then((m) => m.ProgramasPage),
	},
];
