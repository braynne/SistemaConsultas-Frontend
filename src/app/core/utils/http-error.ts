import { HttpErrorResponse } from "@angular/common/http";
import { ApiError } from "@core/models/api-error";

function esApiError(valor: unknown): valor is ApiError {
	return typeof valor === "object" && valor !== null && "message" in valor;
}

export function mensajeError(error: unknown): string {
	if (error instanceof HttpErrorResponse) {
		const cuerpo: unknown = error.error;

		if (error.status === 0) {
			return "No se pudo conectar con el servidor. Verifique su conexión.";
		}

		if (esApiError(cuerpo) && cuerpo.message.trim().length > 0) {
			return cuerpo.message;
		}

		if (typeof cuerpo === "string" && cuerpo.trim().length > 0) {
			return cuerpo;
		}

		switch (error.status) {
			case 0:
				return "No se pudo conectar con el servidor. Verifique su conexión.";
			case 400:
				return "La solicitud no es válida.";
			case 401:
				return "Correo o contraseña incorrectos.";
			case 403:
				return "No tiene permisos para realizar esta acción.";
			case 404:
				return "El recurso solicitado no existe.";
			case 502:
			case 503:
			case 504:
				return "No se pudo conectar con el servidor. Verifique su conexión.";
			default:
				return error.status >= 500
					? "Ocurrió un error en el servidor. Intente más tarde."
					: "Ocurrió un error inesperado.";
		}
	}

	if (error instanceof Error && error.message.trim().length > 0) {
		return error.message;
	}

	return "Ocurrió un error inesperado.";
}

export function erroresPorCampo(error: unknown): Record<string, string> {
	if (!(error instanceof HttpErrorResponse)) {
		return {};
	}

	const cuerpo: unknown = error.error;
	if (!esApiError(cuerpo)) {
		return {};
	}

	return cuerpo.errors ?? {};
}
