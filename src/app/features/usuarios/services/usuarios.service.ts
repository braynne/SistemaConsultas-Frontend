import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";

import { environment } from "@env/environment";
import { ActualizarUsuarioRequest } from "@models/usuario/actualizar-usuario-request";
import { RegistroUsuarioRequest } from "@models/auth/registro-usuario-request";
import { UsuarioResponse } from "@models/usuario/usuario-response";

@Injectable({ providedIn: "root" })
export class UsuariosService {
	private readonly http = inject(HttpClient);
	private readonly apiUrl = `${environment.apiUrl}/usuarios`;

	listar(): Observable<UsuarioResponse[]> {
		return this.http.get<UsuarioResponse[]>(this.apiUrl);
	}

	obtener(id: number): Observable<UsuarioResponse> {
		return this.http.get<UsuarioResponse>(`${this.apiUrl}/${id}`);
	}

	crear(request: RegistroUsuarioRequest): Observable<UsuarioResponse> {
		return this.http.post<UsuarioResponse>(this.apiUrl, request);
	}

	actualizar(id: number, request: ActualizarUsuarioRequest): Observable<UsuarioResponse> {
		return this.http.put<UsuarioResponse>(`${this.apiUrl}/${id}`, request);
	}

	eliminar(id: number): Observable<void> {
		return this.http.delete<void>(`${this.apiUrl}/${id}`);
	}
}
