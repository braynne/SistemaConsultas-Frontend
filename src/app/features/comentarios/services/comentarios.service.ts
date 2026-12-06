import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";

import { environment } from "@env/environment";
import { ActualizarComentarioRequest } from "@models/comentario/actualizar-comentario-request";
import { ComentarioResponse } from "@models/comentario/comentario-response";
import { RegistroComentarioRequest } from "@models/comentario/registro-comentario-request";

@Injectable({ providedIn: "root" })
export class ComentariosService {
	private readonly http = inject(HttpClient);
	private readonly apiUrl = `${environment.apiUrl}/comentarios`;

	listarPorSolicitud(solicitudId: number): Observable<ComentarioResponse[]> {
		return this.http.get<ComentarioResponse[]>(`${this.apiUrl}/solicitud/${solicitudId}`);
	}

	registrar(request: RegistroComentarioRequest): Observable<ComentarioResponse> {
		return this.http.post<ComentarioResponse>(this.apiUrl, request);
	}

	actualizar(id: number, request: ActualizarComentarioRequest): Observable<ComentarioResponse> {
		return this.http.put<ComentarioResponse>(`${this.apiUrl}/${id}`, request);
	}
}
