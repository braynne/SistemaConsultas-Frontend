import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";

import { environment } from "@env/environment";
import { ActualizarModuloRequest } from "@models/modulo/actualizar-modulo-request";
import { ModuloResponse } from "@models/modulo/modulo-response";
import { RegistroModuloRequest } from "@models/modulo/registro-modulo-request";

@Injectable({ providedIn: "root" })
export class ModulosService {
	private readonly http = inject(HttpClient);
	private readonly apiUrl = `${environment.apiUrl}/modulos`;

	listar(): Observable<ModuloResponse[]> {
		return this.http.get<ModuloResponse[]>(this.apiUrl);
	}

	registrar(request: RegistroModuloRequest): Observable<ModuloResponse> {
		return this.http.post<ModuloResponse>(this.apiUrl, request);
	}

	actualizar(id: number, request: ActualizarModuloRequest): Observable<ModuloResponse> {
		return this.http.put<ModuloResponse>(`${this.apiUrl}/${id}`, request);
	}

	eliminar(id: number): Observable<void> {
		return this.http.delete<void>(`${this.apiUrl}/${id}`);
	}
}
