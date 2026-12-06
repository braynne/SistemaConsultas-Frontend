import { TipoNotificacion } from "@models/enums/tipo-notificacion.enum";

export interface NotificacionResponse {
	id: number;
	remitenteId: number;
	nombreRemitente: string;
	nombreDestinatario: string;
	solicitudConsultaId: number;
	numeroConsulta: string;
	tipo: TipoNotificacion;
	titulo: string;
	mensaje: string;
	leida: boolean;
	fechaCreacion: string;
}
