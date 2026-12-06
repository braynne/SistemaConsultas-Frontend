import { Rol } from "@models/enums/rol.enum";

export interface MenuItem {
	etiqueta: string;
	ruta: string;
	roles: Rol[];
	exacto: boolean;
}

/**
 * Menú principal por rol. Los roles de cada ítem son también la fuente de
 * verdad para los guards de las rutas (ver app.routes.ts).
 */
export const MENU_ITEMS: MenuItem[] = [
	{
		etiqueta: "Consultas",
		ruta: "/solicitudes",
		roles: [Rol.ADMINISTRADOR, Rol.DOCENTE],
		exacto: false,
	},
	{
		etiqueta: "Mis solicitudes",
		ruta: "/solicitudes",
		roles: [Rol.ESTUDIANTE],
		exacto: true,
	},
	{
		etiqueta: "Solicitar consulta",
		ruta: "/solicitudes/nueva",
		roles: [Rol.ESTUDIANTE],
		exacto: true,
	},
	{
		etiqueta: "Disponibilidad docente",
		ruta: "/disponibilidad",
		roles: [Rol.ESTUDIANTE],
		exacto: true,
	},
	{
		etiqueta: "Usuarios",
		ruta: "/usuarios",
		roles: [Rol.ADMINISTRADOR],
		exacto: false,
	},
	{
		etiqueta: "Programas",
		ruta: "/programas",
		roles: [Rol.ADMINISTRADOR],
		exacto: false,
	},
	{
		etiqueta: "Módulos",
		ruta: "/modulos",
		roles: [Rol.ADMINISTRADOR],
		exacto: false,
	},
	{
		etiqueta: "Sedes",
		ruta: "/sedes",
		roles: [Rol.ADMINISTRADOR],
		exacto: false,
	},
	{
		etiqueta: "Bloques",
		ruta: "/bloques",
		roles: [Rol.ADMINISTRADOR],
		exacto: false,
	},
	{
		etiqueta: "Recursos físicos",
		ruta: "/recursos-fisicos",
		roles: [Rol.ADMINISTRADOR],
		exacto: false,
	},
	{
		etiqueta: "Notificaciones",
		ruta: "/notificaciones",
		roles: [Rol.ADMINISTRADOR, Rol.DOCENTE, Rol.ESTUDIANTE],
		exacto: true,
	},
];

export function menuPorRol(rol: Rol | null): MenuItem[] {
	if (rol === null) {
		return [];
	}

	return MENU_ITEMS.filter((item) => item.roles.includes(rol));
}
