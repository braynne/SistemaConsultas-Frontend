import { ChangeDetectionStrategy, Component, computed, inject, input } from "@angular/core";
import { RouterLink } from "@angular/router";

import { SessionService } from "@core/services/session.service";
import { etiquetaRol } from "@core/utils/etiquetas";
import { Rol } from "@models/enums/rol.enum";

@Component({
	selector: "app-no-autorizado-page",
	imports: [RouterLink],
	templateUrl: "./no-autorizado.page.html",
	styleUrl: "./no-autorizado.page.css",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NoAutorizadoPage {
	private readonly sesion = inject(SessionService);

	/** Roles exigidos por la ruta, separados por coma (`?requerido=ADMINISTRADOR`). */
	readonly requerido = input<string>("");
	/** Ruta que se intentó abrir (`?ruta=/usuarios`). */
	readonly ruta = input<string>("");
	/** Mensaje opcional enviado por el interceptor de errores. */
	readonly motivo = input<string>("");

	protected readonly autenticado = this.sesion.estaAutenticado;

	protected readonly rolesRequeridos = computed(() => {
		const valor = this.requerido().trim();
		if (valor.length === 0) {
			return "";
		}

		return valor
			.split(",")
			.map((rol) => (Object.values(Rol).includes(rol as Rol) ? etiquetaRol(rol as Rol) : rol))
			.join(", ");
	});
}
