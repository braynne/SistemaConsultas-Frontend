import { Rol } from "@models/enums/rol.enum";

export interface UsuarioResponse {
	id: number;
	identificacion: string;
	nombre: string;
	apellido: string;
	correo: string;
	rol: Rol;
	programaId: number | null;
	programaNombre: string | null;
	activo: boolean;
	fechaCreacion: string;
}
