import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { RouterLink } from "@angular/router";

import { mensajeError } from "@core/utils/http-error";
import { etiquetaPrioridad } from "@core/utils/etiquetas";
import { ModulosService } from "@features/modulos/services/modulos.service";
import { UsuariosService } from "@features/usuarios/services/usuarios.service";
import { PrioridadSolicitud } from "@models/enums/prioridad-solicitud.enum";
import { Rol } from "@models/enums/rol.enum";
import { ModuloResponse } from "@models/modulo/modulo-response";
import { UsuarioResponse } from "@models/usuario/usuario-response";
import { SolicitudesService } from "../../services/solicitudes.service";

type CampoSolicitud =
	| "prioridad"
	| "asunto"
	| "descripcion"
	| "fechaConsulta"
	| "horaConsulta"
	| "docenteId"
	| "moduloId";

@Component({
	selector: "app-nueva-solicitud-page",
	imports: [ReactiveFormsModule, RouterLink],
	templateUrl: "./nueva-solicitud.page.html",
	styleUrl: "./nueva-solicitud.page.css",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NuevaSolicitudPage implements OnInit {
	private readonly solicitudesService = inject(SolicitudesService);
	private readonly usuariosService = inject(UsuariosService);
	private readonly modulosService = inject(ModulosService);
	private readonly fb = inject(FormBuilder);

	protected readonly prioridades = Object.values(PrioridadSolicitud);
	protected readonly etiquetaPrioridad = etiquetaPrioridad;
	protected readonly hoy = (() => {
		const ahora = new Date();
		const mes = String(ahora.getMonth() + 1).padStart(2, "0");
		const dia = String(ahora.getDate()).padStart(2, "0");
		return `${ahora.getFullYear()}-${mes}-${dia}`;
	})();
	protected readonly docentes = signal<UsuarioResponse[]>([]);
	protected readonly modulos = signal<ModuloResponse[]>([]);
	protected readonly cargandoCatalogos = signal(true);
	protected readonly enviando = signal(false);
	protected readonly error = signal<string | null>(null);
	protected readonly exito = signal<string | null>(null);

	protected readonly formulario = this.fb.group({
		prioridad: this.fb.nonNullable.control<PrioridadSolicitud>(PrioridadSolicitud.MEDIA),
		asunto: this.fb.nonNullable.control("", [Validators.required, Validators.maxLength(100)]),
		descripcion: this.fb.nonNullable.control("", [Validators.required]),
		fechaConsulta: this.fb.nonNullable.control("", [Validators.required]),
		horaConsulta: this.fb.nonNullable.control("", [Validators.required]),
		docenteId: this.fb.control<number | null>(null, [Validators.required]),
		moduloId: this.fb.control<number | null>(null, [Validators.required]),
	});

	ngOnInit(): void {
		this.usuariosService.listar().subscribe({
			next: (usuarios) =>
				this.docentes.set(usuarios.filter((usuario) => usuario.rol === Rol.DOCENTE)),
			error: (error: unknown) => this.error.set(mensajeError(error)),
		});

		this.modulosService.listar().subscribe({
			next: (modulos) => {
				this.modulos.set(modulos);
				this.cargandoCatalogos.set(false);
			},
			error: (error: unknown) => {
				this.cargandoCatalogos.set(false);
				this.error.set(mensajeError(error));
			},
		});
	}

	protected enviar(): void {
		this.error.set(null);
		this.exito.set(null);

		if (this.formulario.invalid) {
			this.formulario.markAllAsTouched();
			return;
		}

		const valores = this.formulario.getRawValue();

		if (valores.docenteId === null || valores.moduloId === null) {
			this.error.set("Seleccione el docente y el módulo.");
			return;
		}

		this.enviando.set(true);
		this.solicitudesService
			.registrar({
				prioridad: valores.prioridad,
				asunto: valores.asunto.trim(),
				descripcion: valores.descripcion.trim(),
				fechaConsulta: valores.fechaConsulta,
				horaConsulta: valores.horaConsulta,
				docenteId: valores.docenteId,
				moduloId: valores.moduloId,
			})
			.subscribe({
				next: (solicitud) => {
					this.enviando.set(false);
					this.exito.set(
						`Solicitud registrada correctamente con número ${solicitud.numeroConsulta}.`,
					);
					this.formulario.reset({
						prioridad: PrioridadSolicitud.MEDIA,
						asunto: "",
						descripcion: "",
						fechaConsulta: "",
						horaConsulta: "",
						docenteId: null,
						moduloId: null,
					});
				},
				error: (error: unknown) => {
					this.enviando.set(false);
					this.error.set(mensajeError(error));
				},
			});
	}

	protected campoInvalido(campo: CampoSolicitud): boolean {
		const control = this.formulario.controls[campo];
		return control.invalid && control.touched;
	}
}
