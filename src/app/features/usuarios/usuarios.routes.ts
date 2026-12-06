import { Routes } from "@angular/router";

export const USUARIOS_ROUTES: Routes = [
	{
		path: "",
		title: "Usuarios · SistemaConsultas",
		loadComponent: () => import("./pages/usuarios/usuarios.page").then((m) => m.UsuariosPage),
	},
];
