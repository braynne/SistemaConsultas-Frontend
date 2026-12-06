import { Routes } from "@angular/router";

export const MODULOS_ROUTES: Routes = [
	{
		path: "",
		title: "Módulos · SistemaConsultas",
		loadComponent: () => import("./pages/modulos/modulos.page").then((m) => m.ModulosPage),
	},
];
