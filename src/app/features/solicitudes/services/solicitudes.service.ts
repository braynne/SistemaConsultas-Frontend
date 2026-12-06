import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";

import { environment } from "@env/environment";
import { ActualizarSolicitudConsultaRequest } from "@models/solicitud/actualizar-solicitud-consulta-request";
import { AsignarRecursoFisicoRequest } from "@models/solicitud/asignar-recurso-fisico-request";
import { CambiarEstadoSolicitudRequest } from "@models/solicitud/cambiar-estado-solicitud-request";
import { ReasignarDocenteRequest } from "@models/solicitud/reasignar-docente-request";
import { RegistroSolicitudConsultaRequest } from "@models/solicitud/registro-solicitud-consulta-request";
import { SolicitudConsultaResponse } from "@models/solicitud/solicitud-consulta-response";

@Injectable({ providedIn: "root" })
export class SolicitudesService {
	private readonly http = inject(HttpClient);
	private readonly apiUrl = `${environment.apiUrl}/solicitudes-consultas`;

	listar(): Observable<SolicitudConsultaResponse[]> {
		return this.http.get<SolicitudConsultaResponse[]>(this.apiUrl);
	}

	listarMisSolicitudes(): Observable<SolicitudConsultaResponse[]> {
		return this.http.get<SolicitudConsultaResponse[]>(`${this.apiUrl}/mis-solicitudes`);
	}

	obtener(id: number): Observable<SolicitudConsultaResponse> {
		return this.http.get<SolicitudConsultaResponse>(`${this.apiUrl}/${id}`);
	}

	registrar(request: RegistroSolicitudConsultaRequest): Observable<SolicitudConsultaResponse> {
		return this.http.post<SolicitudConsultaResponse>(this.apiUrl, request);
	}

	actualizar(
		id: number,
		request: ActualizarSolicitudConsultaRequest,
	): Observable<SolicitudConsultaResponse> {
		return this.http.put<SolicitudConsultaResponse>(`${this.apiUrl}/${id}`, request);
	}

	cambiarEstado(
		id: number,
		request: CambiarEstadoSolicitudRequest,
	): Observable<SolicitudConsultaResponse> {
		return this.http.patch<SolicitudConsultaResponse>(`${this.apiUrl}/${id}/estado`, request);
	}

	asignarRecursoFisico(
		id: number,
		request: AsignarRecursoFisicoRequest,
	): Observable<SolicitudConsultaResponse> {
		return this.http.patch<SolicitudConsultaResponse>(
			`${this.apiUrl}/${id}/recurso-fisico`,
			request,
		);
	}

	reasignarDocente(
		id: number,
		request: ReasignarDocenteRequest,
	): Observable<SolicitudConsultaResponse> {
		return this.http.patch<SolicitudConsultaResponse>(`${this.apiUrl}/${id}/docente`, request);
	}
}
