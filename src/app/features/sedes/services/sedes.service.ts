import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";

import { environment } from "@env/environment";
import { ActualizarSedeRequest } from "@models/sede/actualizar-sede-request";
import { RegistroSedeRequest } from "@models/sede/registro-sede-request";
import { SedeResponse } from "@models/sede/sede-response";

@Injectable({ providedIn: "root" })
export class SedesService {
	private readonly http = inject(HttpClient);
	private readonly apiUrl = `${environment.apiUrl}/sedes`;

	listar(): Observable<SedeResponse[]> {
		return this.http.get<SedeResponse[]>(this.apiUrl);
	}

	registrar(request: RegistroSedeRequest): Observable<SedeResponse> {
		return this.http.post<SedeResponse>(this.apiUrl, request);
	}

	actualizar(id: number, request: ActualizarSedeRequest): Observable<SedeResponse> {
		return this.http.put<SedeResponse>(`${this.apiUrl}/${id}`, request);
	}

	eliminar(id: number): Observable<void> {
		return this.http.delete<void>(`${this.apiUrl}/${id}`);
	}
}
