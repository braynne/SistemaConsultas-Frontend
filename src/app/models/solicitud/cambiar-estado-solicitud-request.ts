import { EstadoSolicitud } from "@models/enums/estado-solicitud.enum";

export interface CambiarEstadoSolicitudRequest {
	estado: EstadoSolicitud;
	motivo: string | null;
}
