import { DatePipe } from "@angular/common";
import { HttpErrorResponse } from "@angular/common/http";
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";

import { SessionService } from "@core/services/session.service";
import {
	claseEstado,
	clasePrioridad,
	etiquetaEstado,
	etiquetaPrioridad,
} from "@core/utils/etiquetas";
import { mensajeError } from "@core/utils/http-error";
import { ComentariosService } from "@features/comentarios/services/comentarios.service";
import { ComentarioResponse } from "@models/comentario/comentario-response";
import { Rol } from "@models/enums/rol.enum";
import { SolicitudConsultaResponse } from "@models/solicitud/solicitud-consulta-response";
import { SolicitudesService } from "../../services/solicitudes.service";

@Component({
	selector: "app-solicitud-detalle-page",
	imports: [DatePipe, RouterLink],
	templateUrl: "./solicitud-detalle.page.html",
	styleUrl: "./solicitud-detalle.page.css",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SolicitudDetallePage implements OnInit {
	private readonly solicitudesService = inject(SolicitudesService);
	private readonly comentariosService = inject(ComentariosService);
	private readonly sesion = inject(SessionService);
	private readonly route = inject(ActivatedRoute);

	protected readonly etiquetaEstado = etiquetaEstado;
	protected readonly etiquetaPrioridad = etiquetaPrioridad;
	protected readonly claseEstado = claseEstado;
	protected readonly clasePrioridad = clasePrioridad;
	protected readonly Rol = Rol;
	protected readonly sesionRol = this.sesion.rol;

	protected readonly solicitud = signal<SolicitudConsultaResponse | null>(null);
	protected readonly comentarios = signal<ComentarioResponse[]>([]);
	protected readonly cargando = signal(true);
	protected readonly cargandoComentarios = signal(false);
	protected readonly error = signal<string | null>(null);

	ngOnInit(): void {
		const id = Number(this.route.snapshot.paramMap.get("id"));

		if (!Number.isInteger(id) || id <= 0) {
			this.cargando.set(false);
			this.error.set("Registro no encontrado.");
			return;
		}

		this.solicitudesService.obtener(id).subscribe({
			next: (solicitud) => {
				this.solicitud.set(solicitud);
				this.cargando.set(false);

				if (this.sesion.rol() !== Rol.ADMINISTRADOR) {
					this.cargarComentarios(id);
				}
			},
			error: (error: unknown) => {
				this.cargando.set(false);
				this.error.set(
					error instanceof HttpErrorResponse && error.status === 404
						? "Registro no encontrado."
						: mensajeError(error),
				);
			},
		});
	}

	private cargarComentarios(solicitudId: number): void {
		this.cargandoComentarios.set(true);
		this.comentariosService.listarPorSolicitud(solicitudId).subscribe({
			next: (comentarios) => {
				this.comentarios.set(comentarios);
				this.cargandoComentarios.set(false);
			},
			error: () => {
				this.comentarios.set([]);
				this.cargandoComentarios.set(false);
			},
		});
	}
}
