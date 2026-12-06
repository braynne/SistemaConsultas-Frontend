import {
	ChangeDetectionStrategy,
	Component,
	OnInit,
	computed,
	inject,
	signal,
} from "@angular/core";

import {
	claseEstado,
	clasePrioridad,
	etiquetaEstado,
	etiquetaPrioridad,
} from "@core/utils/etiquetas";
import { mensajeError } from "@core/utils/http-error";
import { UsuariosService } from "@features/usuarios/services/usuarios.service";
import { SolicitudesService } from "@features/solicitudes/services/solicitudes.service";
import { EstadoSolicitud } from "@models/enums/estado-solicitud.enum";
import { Rol } from "@models/enums/rol.enum";
import { SolicitudConsultaResponse } from "@models/solicitud/solicitud-consulta-response";
import { UsuarioResponse } from "@models/usuario/usuario-response";

@Component({
	selector: "app-disponibilidad-page",
	templateUrl: "./disponibilidad.page.html",
	styleUrl: "./disponibilidad.page.css",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DisponibilidadPage implements OnInit {
	private readonly usuariosService = inject(UsuariosService);
	private readonly solicitudesService = inject(SolicitudesService);

	protected readonly etiquetaEstado = etiquetaEstado;
	protected readonly etiquetaPrioridad = etiquetaPrioridad;
	protected readonly claseEstado = claseEstado;
	protected readonly clasePrioridad = clasePrioridad;

	protected readonly docentes = signal<UsuarioResponse[]>([]);
	protected readonly solicitudes = signal<SolicitudConsultaResponse[]>([]);
	protected readonly docenteId = signal<number | null>(null);
	protected readonly cargando = signal(true);
	protected readonly error = signal<string | null>(null);

	protected readonly docenteSeleccionado = computed(
		() => this.docentes().find((docente) => docente.id === this.docenteId()) ?? null,
	);

	protected readonly agenda = computed(() => {
		const docente = this.docenteSeleccionado();

		if (docente === null) {
			return [];
		}

		return this.solicitudes()
			.filter(
				(solicitud) =>
					solicitud.identificacionDocente === docente.identificacion &&
					solicitud.estado !== EstadoSolicitud.RECHAZADA &&
					solicitud.estado !== EstadoSolicitud.CANCELADA,
			)
			.sort((a, b) =>
				`${a.fechaConsulta} ${a.horaConsulta}`.localeCompare(
					`${b.fechaConsulta} ${b.horaConsulta}`,
				),
			);
	});

	ngOnInit(): void {
		this.usuariosService.listar().subscribe({
			next: (usuarios) =>
				this.docentes.set(usuarios.filter((usuario) => usuario.rol === Rol.DOCENTE)),
			error: (error: unknown) => {
				this.cargando.set(false);
				this.error.set(mensajeError(error));
			},
		});

		this.solicitudesService.listarMisSolicitudes().subscribe({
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

	protected seleccionarDocente(event: Event): void {
		const valor = (event.target as HTMLSelectElement).value;
		this.docenteId.set(valor === "" ? null : Number(valor));
	}
}
