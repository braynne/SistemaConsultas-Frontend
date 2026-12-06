import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";

import { environment } from "@env/environment";
import { ActualizarBloqueRequest } from "@models/bloque/actualizar-bloque-request";
import { BloqueResponse } from "@models/bloque/bloque-response";
import { RegistroBloqueRequest } from "@models/bloque/registro-bloque-request";

@Injectable({ providedIn: "root" })
export class BloquesService {
	private readonly http = inject(HttpClient);
	private readonly apiUrl = `${environment.apiUrl}/bloques`;

	listar(): Observable<BloqueResponse[]> {
		return this.http.get<BloqueResponse[]>(this.apiUrl);
	}

	registrar(request: RegistroBloqueRequest): Observable<BloqueResponse> {
		return this.http.post<BloqueResponse>(this.apiUrl, request);
	}

	actualizar(id: number, request: ActualizarBloqueRequest): Observable<BloqueResponse> {
		return this.http.put<BloqueResponse>(`${this.apiUrl}/${id}`, request);
	}

	eliminar(id: number): Observable<void> {
		return this.http.delete<void>(`${this.apiUrl}/${id}`);
	}
}
