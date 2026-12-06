import { EstadoSolicitud } from "@models/enums/estado-solicitud.enum";
import { PrioridadSolicitud } from "@models/enums/prioridad-solicitud.enum";
import { Rol } from "@models/enums/rol.enum";
import { TipoNotificacion } from "@models/enums/tipo-notificacion.enum";
import { TipoRecursoFisico } from "@models/enums/tipo-recurso-fisico.enum";

const ESTADOS: Record<EstadoSolicitud, string> = {
	[EstadoSolicitud.PENDIENTE]: "Pendiente",
	[EstadoSolicitud.RECHAZADA]: "Rechazada",
	[EstadoSolicitud.EN_PROCESO]: "En proceso",
	[EstadoSolicitud.RESUELTA]: "Resuelta",
	[EstadoSolicitud.CANCELADA]: "Cancelada",
};

const PRIORIDADES: Record<PrioridadSolicitud, string> = {
	[PrioridadSolicitud.ALTA]: "Alta",
	[PrioridadSolicitud.MEDIA]: "Media",
	[PrioridadSolicitud.BAJA]: "Baja",
};

const ROLES: Record<Rol, string> = {
	[Rol.ADMINISTRADOR]: "Administrador",
	[Rol.DOCENTE]: "Docente",
	[Rol.ESTUDIANTE]: "Estudiante",
};

const TIPOS_RECURSO: Record<TipoRecursoFisico, string> = {
	[TipoRecursoFisico.SALON]: "Salón",
	[TipoRecursoFisico.LABORATORIO]: "Laboratorio",
	[TipoRecursoFisico.AUDITORIO]: "Auditorio",
};

const TIPOS_NOTIFICACION: Record<TipoNotificacion, string> = {
	[TipoNotificacion.NUEVA_SOLICITUD]: "Nueva solicitud",
	[TipoNotificacion.CAMBIO_ESTADO]: "Cambio de estado",
	[TipoNotificacion.REASIGNACION]: "Reasignación",
	[TipoNotificacion.ASIGNACION_RECURSO]: "Asignación de recurso",
	[TipoNotificacion.CAMBIO_AGENDAMIENTO]: "Cambio de agendamiento",
	[TipoNotificacion.CANCELACION]: "Cancelación",
	[TipoNotificacion.COMENTARIO]: "Comentario",
};

export function etiquetaEstado(estado: EstadoSolicitud): string {
	return ESTADOS[estado];
}

export function etiquetaPrioridad(prioridad: PrioridadSolicitud): string {
	return PRIORIDADES[prioridad];
}

export function etiquetaRol(rol: Rol): string {
	return ROLES[rol];
}

export function etiquetaTipoRecurso(tipo: TipoRecursoFisico): string {
	return TIPOS_RECURSO[tipo];
}

export function etiquetaTipoNotificacion(tipo: TipoNotificacion): string {
	return TIPOS_NOTIFICACION[tipo];
}

export function claseEstado(estado: EstadoSolicitud): string {
	switch (estado) {
		case EstadoSolicitud.PENDIENTE:
			return "badge badge-pendiente";
		case EstadoSolicitud.EN_PROCESO:
			return "badge badge-proceso";
		case EstadoSolicitud.RESUELTA:
			return "badge badge-resuelta";
		case EstadoSolicitud.RECHAZADA:
		case EstadoSolicitud.CANCELADA:
			return "badge badge-cancelada";
	}
}

export function clasePrioridad(prioridad: PrioridadSolicitud): string {
	switch (prioridad) {
		case PrioridadSolicitud.ALTA:
			return "badge badge-alta";
		case PrioridadSolicitud.MEDIA:
			return "badge badge-media";
		case PrioridadSolicitud.BAJA:
			return "badge badge-baja";
	}
}
