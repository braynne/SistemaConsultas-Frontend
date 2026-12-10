import { DatePipe } from "@angular/common";
import {
	ChangeDetectionStrategy,
	Component,
	OnInit,
	computed,
	inject,
	signal,
} from "@angular/core";
import { RouterLink } from "@angular/router";
import { Observable } from "rxjs";

import { SessionService } from "@core/services/session.service";
import {
	claseEstado,
	clasePrioridad,
	etiquetaEstado,
	etiquetaPrioridad,
} from "@core/utils/etiquetas";
import { mensajeError } from "@core/utils/http-error";
import { ComentariosService } from "@features/comentarios/services/comentarios.service";
import { RecursosFisicosService } from "@features/recursos-fisicos/services/recursos-fisicos.service";
import { UsuariosService } from "@features/usuarios/services/usuarios.service";
import { ComentarioResponse } from "@models/comentario/comentario-response";
import { EstadoSolicitud } from "@models/enums/estado-solicitud.enum";
import { PrioridadSolicitud } from "@models/enums/prioridad-solicitud.enum";
import { Rol } from "@models/enums/rol.enum";
import { RecursoFisicoResponse } from "@models/recurso-fisico/recurso-fisico-response";
import { SolicitudConsultaResponse } from "@models/solicitud/solicitud-consulta-response";
import { UsuarioResponse } from "@models/usuario/usuario-response";
import { SolicitudesService } from "../../services/solicitudes.service";

interface OpcionEstado {
	valor: EstadoSolicitud;
	etiqueta: string;
}

@Component({
	selector: "app-solicitudes-page",
	imports: [DatePipe, RouterLink],
	templateUrl: "./solicitudes.page.html",
	styleUrl: "./solicitudes.page.css",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SolicitudesPage implements OnInit {
	private readonly solicitudesService = inject(SolicitudesService);
	private readonly comentariosService = inject(ComentariosService);
	private readonly usuariosService = inject(UsuariosService);
	private readonly recursosService = inject(RecursosFisicosService);
	private readonly sesion = inject(SessionService);

	protected readonly Rol = Rol;
	protected readonly estados = Object.values(EstadoSolicitud);
	protected readonly prioridades = Object.values(PrioridadSolicitud);
	protected readonly etiquetaEstado = etiquetaEstado;
	protected readonly etiquetaPrioridad = etiquetaPrioridad;
	protected readonly claseEstado = claseEstado;
	protected readonly clasePrioridad = clasePrioridad;

	protected readonly rol = this.sesion.rol;

	protected readonly tituloPagina = computed(() => {
		switch (this.rol()) {
			case Rol.ADMINISTRADOR:
				return "Todas las consultas";
			case Rol.DOCENTE:
				return "Consultas asignadas";
			case Rol.ESTUDIANTE:
				return "Mis solicitudes";
			default:
				return "Consultas";
		}
	});

	protected readonly solicitudes = signal<SolicitudConsultaResponse[]>([]);
	protected readonly perfil = signal<UsuarioResponse | null>(null);
	protected readonly cargando = signal(true);
	protected readonly error = signal<string | null>(null);

	protected readonly filtro = signal("");
	protected readonly filtroEstado = signal<EstadoSolicitud | "">("");
	protected readonly filtroPrioridad = signal<PrioridadSolicitud | "">("");

	protected readonly detalle = signal<SolicitudConsultaResponse | null>(null);
	protected readonly comentarios = signal<ComentarioResponse[]>([]);
	protected readonly cargandoComentarios = signal(false);
	protected readonly nuevoComentario = signal("");
	protected readonly enviandoComentario = signal(false);

	protected readonly docentes = signal<UsuarioResponse[]>([]);
	protected readonly recursos = signal<RecursoFisicoResponse[]>([]);
	protected readonly estadoSeleccionado = signal<EstadoSolicitud | "">("");
	protected readonly motivo = signal("");
	protected readonly recursoSeleccionado = signal<number | null>(null);
	protected readonly docenteSeleccionado = signal<number | null>(null);
	protected readonly procesandoAccion = signal(false);
	protected readonly errorAccion = signal<string | null>(null);
	protected readonly exitoAccion = signal<string | null>(null);

	protected readonly solicitudesVisibles = computed(() => {
		const rol = this.rol();
		const identificacion = this.perfil()?.identificacion;
		let lista = this.solicitudes();

		if (rol === Rol.DOCENTE) {
			lista = lista.filter((solicitud) => solicitud.identificacionDocente === identificacion);
		} else if (rol === Rol.ESTUDIANTE) {
			lista = lista.filter(
				(solicitud) => solicitud.identificacionEstudiante === identificacion,
			);
		}

		const texto = this.filtro().trim().toLowerCase();
		const estado = this.filtroEstado();
		const prioridad = this.filtroPrioridad();

		if (estado !== "") {
			lista = lista.filter((solicitud) => solicitud.estado === estado);
		}

		if (prioridad !== "") {
			lista = lista.filter((solicitud) => solicitud.prioridad === prioridad);
		}

		if (texto.length > 0) {
			lista = lista.filter(
				(solicitud) =>
					solicitud.numeroConsulta.toLowerCase().includes(texto) ||
					solicitud.asunto.toLowerCase().includes(texto) ||
					solicitud.nombreCompletoEstudiante.toLowerCase().includes(texto) ||
					solicitud.nombreCompletoDocente.toLowerCase().includes(texto),
			);
		}

		return lista;
	});

	protected readonly opcionesEstado = computed<OpcionEstado[]>(() => {
		const detalle = this.detalle();
		const rol = this.rol();

		if (detalle === null || rol === null) {
			return [];
		}

		if (rol === Rol.DOCENTE) {
			if (detalle.estado === EstadoSolicitud.PENDIENTE) {
				return [
					{ valor: EstadoSolicitud.EN_PROCESO, etiqueta: "Aceptar (en proceso)" },
					{ valor: EstadoSolicitud.RECHAZADA, etiqueta: "Rechazar" },
				];
			}

			if (detalle.estado === EstadoSolicitud.EN_PROCESO) {
				return [{ valor: EstadoSolicitud.RESUELTA, etiqueta: "Marcar como resuelta" }];
			}

			return [];
		}

		if (rol === Rol.ESTUDIANTE) {
			if (
				detalle.estado === EstadoSolicitud.PENDIENTE ||
				detalle.estado === EstadoSolicitud.EN_PROCESO
			) {
				return [{ valor: EstadoSolicitud.CANCELADA, etiqueta: "Cancelar consulta" }];
			}
		}

		return [];
	});

	protected readonly motivoRequerido = computed(() => {
		const estado = this.estadoSeleccionado();
		return estado === EstadoSolicitud.RECHAZADA || estado === EstadoSolicitud.CANCELADA;
	});

	protected readonly puedeGestionar = computed(() => {
		const detalle = this.detalle();
		const rol = this.rol();
		return (
			rol === Rol.ADMINISTRADOR &&
			detalle !== null &&
			(detalle.estado === EstadoSolicitud.PENDIENTE ||
				detalle.estado === EstadoSolicitud.EN_PROCESO)
		);
	});

	protected readonly puedeVerComentarios = computed(
		() => this.rol() !== Rol.ADMINISTRADOR && this.detalle() !== null,
	);

	protected readonly puedeComentar = computed(() => {
		const detalle = this.detalle();
		const rol = this.rol();
		return (
			rol !== Rol.ADMINISTRADOR &&
			detalle !== null &&
			detalle.estado === EstadoSolicitud.EN_PROCESO
		);
	});

	ngOnInit(): void {
		const rol = this.rol();

		if (rol === Rol.ADMINISTRADOR) {
			this.cargarSolicitudes();
			this.cargarDocentes();
			this.cargarRecursos();
			return;
		}

		const idUsuario = this.sesion.id();
		if (idUsuario === null) {
			this.cargando.set(false);
			this.error.set("No se pudo identificar al usuario de la sesión.");
			return;
		}

		this.usuariosService.obtener(idUsuario).subscribe({
			next: (perfil) => {
				this.perfil.set(perfil);
				this.cargarSolicitudes();
			},
			error: (error: unknown) => {
				this.cargando.set(false);
				this.error.set(mensajeError(error));
			},
		});
	}

	protected filtrar(event: Event): void {
		this.filtro.set((event.target as HTMLInputElement).value);
	}

	protected filtrarPorEstado(event: Event): void {
		this.filtroEstado.set((event.target as HTMLSelectElement).value as EstadoSolicitud | "");
	}

	protected filtrarPorPrioridad(event: Event): void {
		this.filtroPrioridad.set(
			(event.target as HTMLSelectElement).value as PrioridadSolicitud | "",
		);
	}

	protected verDetalle(solicitud: SolicitudConsultaResponse): void {
		this.detalle.set(solicitud);
		this.estadoSeleccionado.set("");
		this.motivo.set("");
		this.recursoSeleccionado.set(null);
		this.docenteSeleccionado.set(null);
		this.nuevoComentario.set("");
		this.comentarios.set([]);
		this.errorAccion.set(null);
		this.exitoAccion.set(null);

		if (this.puedeVerComentarios()) {
			this.cargarComentarios(solicitud.id);
		}
	}

	protected cerrarDetalle(): void {
		if (this.procesandoAccion() || this.enviandoComentario()) {
			return;
		}
		this.detalle.set(null);
		this.comentarios.set([]);
		this.errorAccion.set(null);
		this.exitoAccion.set(null);
	}

	protected seleccionarEstado(event: Event): void {
		this.estadoSeleccionado.set(
			(event.target as HTMLSelectElement).value as EstadoSolicitud | "",
		);
	}

	protected actualizarMotivo(event: Event): void {
		this.motivo.set((event.target as HTMLTextAreaElement).value);
	}

	protected seleccionarRecurso(event: Event): void {
		const valor = (event.target as HTMLSelectElement).value;
		this.recursoSeleccionado.set(valor === "" ? null : Number(valor));
	}

	protected seleccionarDocente(event: Event): void {
		const valor = (event.target as HTMLSelectElement).value;
		this.docenteSeleccionado.set(valor === "" ? null : Number(valor));
	}

	protected actualizarComentario(event: Event): void {
		this.nuevoComentario.set((event.target as HTMLTextAreaElement).value);
	}

	protected cambiarEstado(): void {
		const detalle = this.detalle();
		const estado = this.estadoSeleccionado();

		if (detalle === null || estado === "") {
			this.errorAccion.set("Seleccione el nuevo estado.");
			return;
		}

		const motivo = this.motivo().trim();
		if (this.motivoRequerido() && motivo.length === 0) {
			this.errorAccion.set("Debe indicar un motivo para este cambio de estado.");
			return;
		}

		this.ejecutarAccion(
			this.solicitudesService.cambiarEstado(detalle.id, {
				estado,
				motivo: motivo.length > 0 ? motivo : null,
			}),
			"Estado actualizado correctamente.",
		);
	}

	protected asignarRecurso(): void {
		const detalle = this.detalle();
		const recursoId = this.recursoSeleccionado();

		if (detalle === null || recursoId === null) {
			this.errorAccion.set("Seleccione un recurso físico.");
			return;
		}

		this.ejecutarAccion(
			this.solicitudesService.asignarRecursoFisico(detalle.id, {
				recursoFisicoId: recursoId,
			}),
			"Recurso físico asignado correctamente.",
		);
	}

	protected reasignarDocente(): void {
		const detalle = this.detalle();
		const docenteId = this.docenteSeleccionado();

		if (detalle === null || docenteId === null) {
			this.errorAccion.set("Seleccione un docente.");
			return;
		}

		this.ejecutarAccion(
			this.solicitudesService.reasignarDocente(detalle.id, { docenteId }),
			"Docente reasignado correctamente.",
		);
	}

	protected enviarComentario(): void {
		const detalle = this.detalle();
		const contenido = this.nuevoComentario().trim();

		if (detalle === null) {
			return;
		}

		if (contenido.length === 0) {
			this.errorAccion.set("Escriba un comentario.");
			return;
		}

		this.errorAccion.set(null);
		this.enviandoComentario.set(true);
		this.comentariosService
			.registrar({ contenido, solicitudConsultaId: detalle.id })
			.subscribe({
				next: () => {
					this.enviandoComentario.set(false);
					this.nuevoComentario.set("");
					this.cargarComentarios(detalle.id);
				},
				error: (error: unknown) => {
					this.enviandoComentario.set(false);
					this.errorAccion.set(mensajeError(error));
				},
			});
	}

	private ejecutarAccion(
		peticion$: Observable<SolicitudConsultaResponse>,
		mensaje: string,
	): void {
		this.procesandoAccion.set(true);
		this.errorAccion.set(null);
		this.exitoAccion.set(null);

		peticion$.subscribe({
			next: (actualizada) => {
				this.procesandoAccion.set(false);
				this.detalle.set(actualizada);
				this.solicitudes.update((lista) =>
					lista.map((solicitud) =>
						solicitud.id === actualizada.id ? actualizada : solicitud,
					),
				);
				this.estadoSeleccionado.set("");
				this.motivo.set("");
				this.recursoSeleccionado.set(null);
				this.docenteSeleccionado.set(null);
				this.exitoAccion.set(mensaje);
			},
			error: (error: unknown) => {
				this.procesandoAccion.set(false);
				this.errorAccion.set(mensajeError(error));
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

	private cargarSolicitudes(): void {
		this.cargando.set(true);
		this.error.set(null);

		const solicitudes$ =
			this.rol() === Rol.ADMINISTRADOR
				? this.solicitudesService.listar()
				: this.solicitudesService.listarMisSolicitudes();

		solicitudes$.subscribe({
			next: (solicitudes) => {
				this.solicitudes.set(solicitudes);
				this.cargando.set(false);
			},
			error: (error: unknown) => {
				this.cargando.set(false);
				this.error.set(mensajeError(error));
			},
		});
	}

	private cargarDocentes(): void {
		this.usuariosService.listar().subscribe({
			next: (usuarios) =>
				this.docentes.set(usuarios.filter((usuario) => usuario.rol === Rol.DOCENTE)),
			error: () => this.docentes.set([]),
		});
	}

	private cargarRecursos(): void {
		this.recursosService.listar().subscribe({
			next: (recursos) => this.recursos.set(recursos),
			error: () => this.recursos.set([]),
		});
	}
}
