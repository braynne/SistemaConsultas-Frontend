import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";

import { environment } from "@env/environment";
import { ActualizarProgramaRequest } from "@models/programa/actualizar-programa-request";
import { ProgramaAcademicoResponse } from "@models/programa/programa-academico-response";
import { RegistroProgramaRequest } from "@models/programa/registro-programa-request";

@Injectable({ providedIn: "root" })
export class ProgramasService {
	private readonly http = inject(HttpClient);
	private readonly apiUrl = `${environment.apiUrl}/programas`;

	listar(): Observable<ProgramaAcademicoResponse[]> {
		return this.http.get<ProgramaAcademicoResponse[]>(this.apiUrl);
	}

	obtener(id: number): Observable<ProgramaAcademicoResponse> {
		return this.http.get<ProgramaAcademicoResponse>(`${this.apiUrl}/${id}`);
	}

	registrar(request: RegistroProgramaRequest): Observable<ProgramaAcademicoResponse> {
		return this.http.post<ProgramaAcademicoResponse>(this.apiUrl, request);
	}

	actualizar(
		id: number,
		request: ActualizarProgramaRequest,
	): Observable<ProgramaAcademicoResponse> {
		return this.http.put<ProgramaAcademicoResponse>(`${this.apiUrl}/${id}`, request);
	}

	eliminar(id: number): Observable<void> {
		return this.http.delete<void>(`${this.apiUrl}/${id}`);
	}
}
