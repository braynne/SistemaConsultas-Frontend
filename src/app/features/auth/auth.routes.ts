import { Routes } from "@angular/router";

export const AUTH_ROUTES: Routes = [
	{ path: "", pathMatch: "full", redirectTo: "login" },
	{
		path: "login",
		title: "Iniciar sesión · SistemaConsultas",
		loadComponent: () => import("./pages/login/login.page").then((m) => m.LoginPage),
	},
	{
		path: "registro",
		title: "Registro de estudiante · SistemaConsultas",
		loadComponent: () => import("./pages/register/register.page").then((m) => m.RegisterPage),
	},
	{ path: "**", redirectTo: "login" },
];
