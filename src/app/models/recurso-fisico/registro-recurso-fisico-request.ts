import { TipoRecursoFisico } from "@models/enums/tipo-recurso-fisico.enum";

export interface RegistroRecursoFisicoRequest {
	nombre: string;
	tipo: TipoRecursoFisico;
	bloqueId: number;
}
