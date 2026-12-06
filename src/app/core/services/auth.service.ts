import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Router } from "@angular/router";
import { Observable, tap } from "rxjs";

import { environment } from "@env/environment";
import { ForgotPasswordRequest } from "@models/auth/forgot-password-request";
import { LoginRequest } from "@models/auth/login-request";
import { LoginResponse } from "@models/auth/login-response";
import { RegistroUsuarioRequest } from "@models/auth/registro-usuario-request";
import { ResetPasswordRequest } from "@models/auth/reset-password-request";
import { SessionService } from "./session.service";

@Injectable({ providedIn: "root" })
export class AuthService {
	private readonly http = inject(HttpClient);
	private readonly router = inject(Router);
	private readonly sesion = inject(SessionService);
	private readonly apiUrl = environment.apiUrl;

	iniciarSesion(request: LoginRequest): Observable<LoginResponse> {
		return this.http
			.post<LoginResponse>(`${this.apiUrl}/auth/login`, request)
			.pipe(tap((respuesta) => this.sesion.iniciar(respuesta)));
	}

	registrar(request: RegistroUsuarioRequest): Observable<string> {
		return this.http.post(`${this.apiUrl}/auth/register`, request, {
			responseType: "text",
		});
	}

	solicitarRecuperacion(request: ForgotPasswordRequest): Observable<string> {
		return this.http.post(`${this.apiUrl}/auth/forgot-password`, request, {
			responseType: "text",
		});
	}

	restablecerPassword(request: ResetPasswordRequest): Observable<string> {
		return this.http.post(`${this.apiUrl}/auth/reset-password`, request, {
			responseType: "text",
		});
	}

	cerrarSesion(): void {
		this.sesion.cerrar();
		void this.router.navigate(["/auth/login"]);
	}
}
