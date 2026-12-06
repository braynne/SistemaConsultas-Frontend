import { Routes } from "@angular/router";

export const BLOQUES_ROUTES: Routes = [
	{
		path: "",
		title: "Bloques · SistemaConsultas",
		loadComponent: () => import("./pages/bloques/bloques.page").then((m) => m.BloquesPage),
	},
];
