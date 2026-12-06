import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { RouterLink } from "@angular/router";

import { menuPorRol } from "@core/layout/menu";
import { SessionService } from "@core/services/session.service";
import { Rol } from "@models/enums/rol.enum";

@Component({
	selector: "app-inicio-page",
	imports: [RouterLink],
	templateUrl: "./inicio.page.html",
	styleUrl: "./inicio.page.css",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InicioPage {
	private readonly sesion = inject(SessionService);

	protected readonly usuario = this.sesion.sesion;
	protected readonly menu = computed(() => menuPorRol(this.sesion.rol()));
	protected readonly rolEtiqueta = computed(() => {
		switch (this.sesion.rol()) {
			case Rol.ADMINISTRADOR:
				return "Administrador";
			case Rol.DOCENTE:
				return "Docente";
			case Rol.ESTUDIANTE:
				return "Estudiante";
			default:
				return "Usuario";
		}
	});
}
