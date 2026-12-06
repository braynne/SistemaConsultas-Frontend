import { Injectable, computed, signal } from "@angular/core";
import { LoginResponse } from "@models/auth/login-response";

const CLAVE_SESION = "sc_sesion";

@Injectable({ providedIn: "root" })
export class SessionService {
	private readonly sesionInterna = signal<LoginResponse | null>(this.leerSesion());

	readonly sesion = this.sesionInterna.asReadonly();
	readonly token = computed(() => this.sesionInterna()?.token ?? null);
	readonly id = computed(() => this.sesionInterna()?.id_usuario ?? null);
	readonly correo = computed(() => this.sesionInterna()?.correo ?? null);
	readonly rol = computed(() => this.sesionInterna()?.rol ?? null);
	readonly nombre = computed(() => this.sesionInterna()?.nombre ?? null);
	readonly estaAutenticado = computed(() => this.sesionInterna() !== null);

	iniciar(sesion: LoginResponse): void {
		this.guardarSesion(sesion);
		this.sesionInterna.set(sesion);
	}

	cerrar(): void {
		try {
			localStorage.removeItem(CLAVE_SESION);
		} catch {
			/* localStorage no disponible: la sesión en memoria se limpia igualmente */
		}
		this.sesionInterna.set(null);
	}

	private leerSesion(): LoginResponse | null {
		try {
			const valor = localStorage.getItem(CLAVE_SESION);
			if (!valor) {
				return null;
			}

			const sesion = JSON.parse(valor) as LoginResponse;
			if (!sesion.token || !sesion.rol) {
				localStorage.removeItem(CLAVE_SESION);
				return null;
			}

			return sesion;
		} catch {
			return null;
		}
	}

	private guardarSesion(sesion: LoginResponse): void {
		try {
			localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
		} catch {
			/* localStorage no disponible: la sesión seguirá en memoria */
		}
	}
}
