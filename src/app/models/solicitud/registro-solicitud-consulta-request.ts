import { PrioridadSolicitud } from "@models/enums/prioridad-solicitud.enum";

export interface RegistroSolicitudConsultaRequest {
	prioridad: PrioridadSolicitud;
	asunto: string;
	descripcion: string;
	fechaConsulta: string;
	horaConsulta: string;
	docenteId: number;
	moduloId: number;
}
