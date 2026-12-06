import { Routes } from "@angular/router";

export const RECURSOS_FISICOS_ROUTES: Routes = [
	{
		path: "",
		title: "Recursos físicos · SistemaConsultas",
		loadComponent: () =>
			import("./pages/recursos-fisicos/recursos-fisicos.page").then(
				(m) => m.RecursosFisicosPage,
			),
	},
];
