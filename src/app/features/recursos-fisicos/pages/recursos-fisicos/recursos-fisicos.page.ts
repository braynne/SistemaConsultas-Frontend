import {
	ChangeDetectionStrategy,
	Component,
	OnInit,
	computed,
	inject,
	signal,
} from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";

import { etiquetaTipoRecurso } from "@core/utils/etiquetas";
import { mensajeError } from "@core/utils/http-error";
import { BloquesService } from "@features/bloques/services/bloques.service";
import { BloqueResponse } from "@models/bloque/bloque-response";
import { TipoRecursoFisico } from "@models/enums/tipo-recurso-fisico.enum";
import { RecursoFisicoResponse } from "@models/recurso-fisico/recurso-fisico-response";
import { RecursosFisicosService } from "../../services/recursos-fisicos.service";

@Component({
	selector: "app-recursos-fisicos-page",
	imports: [ReactiveFormsModule],
	templateUrl: "./recursos-fisicos.page.html",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecursosFisicosPage implements OnInit {
	private readonly recursosService = inject(RecursosFisicosService);
	private readonly bloquesService = inject(BloquesService);
	private readonly fb = inject(FormBuilder);

	protected readonly tipos = Object.values(TipoRecursoFisico);
	protected readonly etiquetaTipo = etiquetaTipoRecurso;

	protected readonly recursos = signal<RecursoFisicoResponse[]>([]);
	protected readonly bloques = signal<BloqueResponse[]>([]);
	protected readonly filtro = signal("");
	protected readonly filtroTipo = signal<TipoRecursoFisico | "">("");
	protected readonly cargando = signal(true);
	protected readonly error = signal<string | null>(null);
	protected readonly mensajeExito = signal<string | null>(null);

	protected readonly modalAbierto = signal(false);
	protected readonly recursoEditando = signal<RecursoFisicoResponse | null>(null);
	protected readonly guardando = signal(false);
	protected readonly errorFormulario = signal<string | null>(null);

	protected readonly formulario = this.fb.group({
		nombre: this.fb.nonNullable.control("", [Validators.required, Validators.maxLength(100)]),
		tipo: this.fb.nonNullable.control<TipoRecursoFisico>(TipoRecursoFisico.SALON),
		bloqueId: this.fb.control<number | null>(null),
	});

	protected readonly recursosFiltrados = computed(() => {
		const texto = this.filtro().trim().toLowerCase();
		const tipo = this.filtroTipo();
		let lista = this.recursos();

		if (tipo !== "") {
			lista = lista.filter((recurso) => recurso.tipo === tipo);
		}

		if (texto.length === 0) {
			return lista;
		}

		return lista.filter(
			(recurso) =>
				recurso.nombre.toLowerCase().includes(texto) ||
				recurso.bloqueNombre.toLowerCase().includes(texto),
		);
	});

	ngOnInit(): void {
		this.cargarBloques();
		this.cargarRecursos();
	}

	protected filtrar(event: Event): void {
		this.filtro.set((event.target as HTMLInputElement).value);
	}

	protected filtrarPorTipo(event: Event): void {
		this.filtroTipo.set((event.target as HTMLSelectElement).value as TipoRecursoFisico | "");
	}

	protected abrirCrear(): void {
		this.recursoEditando.set(null);
		this.errorFormulario.set(null);
		this.formulario.reset({
			nombre: "",
			tipo: TipoRecursoFisico.SALON,
			bloqueId: null,
		});
		this.modalAbierto.set(true);
	}

	protected abrirEditar(recurso: RecursoFisicoResponse): void {
		this.recursoEditando.set(recurso);
		this.errorFormulario.set(null);
		this.formulario.reset({
			nombre: recurso.nombre,
			tipo: recurso.tipo,
			bloqueId: recurso.bloqueId,
		});
		this.modalAbierto.set(true);
	}

	protected cerrarModal(): void {
		if (!this.guardando()) {
			this.modalAbierto.set(false);
			this.errorFormulario.set(null);
		}
	}

	protected guardar(): void {
		this.errorFormulario.set(null);

		if (this.formulario.invalid) {
			this.formulario.markAllAsTouched();
			return;
		}

		const valores = this.formulario.getRawValue();
		const nombre = valores.nombre.trim();
		const editando = this.recursoEditando();

		if (editando === null && valores.bloqueId === null) {
			this.errorFormulario.set("Seleccione un bloque.");
			return;
		}

		this.guardando.set(true);
		const peticion$ =
			editando === null
				? this.recursosService.registrar({
						nombre,
						tipo: valores.tipo,
						bloqueId: valores.bloqueId as number,
					})
				: this.recursosService.actualizar(editando.id, { nombre });

		peticion$.subscribe({
			next: () => {
				this.guardando.set(false);
				this.modalAbierto.set(false);
				this.mensajeExito.set(
					editando === null
						? "Recurso registrado correctamente."
						: "Recurso actualizado correctamente.",
				);
				this.cargarRecursos();
			},
			error: (error: unknown) => {
				this.guardando.set(false);
				this.errorFormulario.set(mensajeError(error));
			},
		});
	}

	protected eliminar(recurso: RecursoFisicoResponse): void {
		if (!window.confirm(`¿Desea desactivar el recurso "${recurso.nombre}"?`)) {
			return;
		}

		this.mensajeExito.set(null);
		this.recursosService.eliminar(recurso.id).subscribe({
			next: () => {
				this.mensajeExito.set("Recurso desactivado correctamente.");
				this.cargarRecursos();
			},
			error: (error: unknown) => this.error.set(mensajeError(error)),
		});
	}

	protected campoInvalido(): boolean {
		const control = this.formulario.controls.nombre;
		return control.invalid && control.touched;
	}

	private cargarBloques(): void {
		this.bloquesService.listar().subscribe({
			next: (bloques) => this.bloques.set(bloques),
			error: (error: unknown) => this.error.set(mensajeError(error)),
		});
	}

	private cargarRecursos(): void {
		this.cargando.set(true);
		this.error.set(null);

		this.recursosService.listar().subscribe({
			next: (recursos) => {
				this.recursos.set(recursos);
				this.cargando.set(false);
			},
			error: (error: unknown) => {
				this.cargando.set(false);
				this.error.set(mensajeError(error));
			},
		});
	}
}
