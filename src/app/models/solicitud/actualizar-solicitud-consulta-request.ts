import { PrioridadSolicitud } from "@models/enums/prioridad-solicitud.enum";

export interface ActualizarSolicitudConsultaRequest {
	prioridad: PrioridadSolicitud;
	asunto: string;
	descripcion: string;
	fechaConsulta: string;
	horaConsulta: string;
	moduloId: number;
	motivo: string | null;
}
