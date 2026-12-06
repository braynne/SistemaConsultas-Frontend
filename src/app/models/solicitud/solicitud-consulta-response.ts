import { EstadoSolicitud } from "@models/enums/estado-solicitud.enum";
import { PrioridadSolicitud } from "@models/enums/prioridad-solicitud.enum";

export interface SolicitudConsultaResponse {
	id: number;
	numeroConsulta: string;
	estado: EstadoSolicitud;
	prioridad: PrioridadSolicitud;
	asunto: string;
	descripcion: string;
	fechaCreacion: string;
	fechaConsulta: string;
	horaConsulta: string;
	identificacionEstudiante: string;
	nombreCompletoEstudiante: string;
	identificacionDocente: string;
	nombreCompletoDocente: string;
	nombreModulo: string;
	nombrePrograma: string | null;
	nombreRecursoFisico: string | null;
}
