import {
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	OnInit,
	computed,
	inject,
	signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { filter } from "rxjs";

import { AuthService } from "@core/services/auth.service";
import { SessionService } from "@core/services/session.service";
import { NotificacionesService } from "@core/services/notificaciones.service";
import { menuPorRol } from "../menu";

@Component({
	selector: "app-shell",
	imports: [RouterOutlet, RouterLink, RouterLinkActive],
	templateUrl: "./shell.component.html",
	styleUrl: "./shell.component.css",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShellComponent implements OnInit {
	private readonly sesion = inject(SessionService);
	private readonly auth = inject(AuthService);
	private readonly notificacionesService = inject(NotificacionesService);
	private readonly router = inject(Router);
	private readonly destroyRef = inject(DestroyRef);

	protected readonly usuario = this.sesion.sesion;
	protected readonly menu = computed(() => menuPorRol(this.sesion.rol()));
	protected readonly noLeidas = signal(0);

	constructor() {
		this.router.events
			.pipe(
				filter((event) => event instanceof NavigationEnd),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe(() => this.actualizarContador());
	}

	ngOnInit(): void {
		this.actualizarContador();
	}

	protected cerrarSesion(): void {
		this.auth.cerrarSesion();
	}

	private actualizarContador(): void {
		this.notificacionesService.contarNoLeidas().subscribe({
			next: (total) => this.noLeidas.set(total),
			error: () => this.noLeidas.set(0),
		});
	}
}
