import { DatePipe } from "@angular/common";
import {
	ChangeDetectionStrategy,
	Component,
	OnInit,
	computed,
	inject,
	signal,
} from "@angular/core";

import { etiquetaTipoNotificacion } from "@core/utils/etiquetas";
import { mensajeError } from "@core/utils/http-error";
import { NotificacionResponse } from "@models/notificacion/notificacion-response";
import { NotificacionesService } from "@core/services/notificaciones.service";

@Component({
	selector: "app-notificaciones-page",
	imports: [DatePipe],
	templateUrl: "./notificaciones.page.html",
	styleUrl: "./notificaciones.page.css",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificacionesPage implements OnInit {
	private readonly notificacionesService = inject(NotificacionesService);

	protected readonly etiquetaTipo = etiquetaTipoNotificacion;

	protected readonly notificaciones = signal<NotificacionResponse[]>([]);
	protected readonly soloNoLeidas = signal(false);
	protected readonly cargando = signal(true);
	protected readonly error = signal<string | null>(null);
	protected readonly mensajeExito = signal<string | null>(null);

	protected readonly noLeidas = computed(
		() => this.notificaciones().filter((notificacion) => !notificacion.leida).length,
	);

	protected readonly notificacionesFiltradas = computed(() => {
		const lista = this.notificaciones();
		return this.soloNoLeidas() ? lista.filter((notificacion) => !notificacion.leida) : lista;
	});

	ngOnInit(): void {
		this.cargarNotificaciones();
	}

	protected alternarFiltro(event: Event): void {
		this.soloNoLeidas.set((event.target as HTMLInputElement).checked);
	}

	protected marcarLeida(notificacion: NotificacionResponse): void {
		if (notificacion.leida) {
			return;
		}

		this.mensajeExito.set(null);
		this.notificacionesService.marcarLeida(notificacion.id).subscribe({
			next: (actualizada) => {
				this.notificaciones.update((lista) =>
					lista.map((item) => (item.id === actualizada.id ? actualizada : item)),
				);
				this.mensajeExito.set("Notificación marcada como leída.");
			},
			error: (error: unknown) => this.error.set(mensajeError(error)),
		});
	}

	private cargarNotificaciones(): void {
		this.cargando.set(true);
		this.error.set(null);

		this.notificacionesService.listar().subscribe({
			next: (notificaciones) => {
				this.notificaciones.set(notificaciones);
				this.cargando.set(false);
			},
			error: (error: unknown) => {
				this.cargando.set(false);
				this.error.set(mensajeError(error));
			},
		});
	}
}
