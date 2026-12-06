import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";

import { environment } from "@env/environment";
import { NotificacionResponse } from "@models/notificacion/notificacion-response";
@Injectable({ providedIn: "root" })
export class NotificacionesService {
	private readonly http = inject(HttpClient);
	private readonly apiUrl = `${environment.apiUrl}/notificaciones`;

	listar(): Observable<NotificacionResponse[]> {
		return this.http.get<NotificacionResponse[]>(this.apiUrl);
	}

	contarNoLeidas(): Observable<number> {
		return this.http.get<number>(`${this.apiUrl}/no-leidas/count`);
	}

	marcarLeida(id: number): Observable<NotificacionResponse> {
		return this.http.patch<NotificacionResponse>(`${this.apiUrl}/${id}/leer`, {});
	}
}
