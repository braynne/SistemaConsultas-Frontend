import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";

import { environment } from "@env/environment";
import { ActualizarRecursoFisicoRequest } from "@models/recurso-fisico/actualizar-recurso-fisico-request";
import { RecursoFisicoResponse } from "@models/recurso-fisico/recurso-fisico-response";
import { RegistroRecursoFisicoRequest } from "@models/recurso-fisico/registro-recurso-fisico-request";

@Injectable({ providedIn: "root" })
export class RecursosFisicosService {
	private readonly http = inject(HttpClient);
	private readonly apiUrl = `${environment.apiUrl}/recursos-fisicos`;

	listar(): Observable<RecursoFisicoResponse[]> {
		return this.http.get<RecursoFisicoResponse[]>(this.apiUrl);
	}

	registrar(request: RegistroRecursoFisicoRequest): Observable<RecursoFisicoResponse> {
		return this.http.post<RecursoFisicoResponse>(this.apiUrl, request);
	}

	actualizar(
		id: number,
		request: ActualizarRecursoFisicoRequest,
	): Observable<RecursoFisicoResponse> {
		return this.http.put<RecursoFisicoResponse>(`${this.apiUrl}/${id}`, request);
	}

	eliminar(id: number): Observable<void> {
		return this.http.delete<void>(`${this.apiUrl}/${id}`);
	}
}
