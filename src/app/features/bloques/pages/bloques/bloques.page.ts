import {
	ChangeDetectionStrategy,
	Component,
	OnInit,
	computed,
	inject,
	signal,
} from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";

import { mensajeError } from "@core/utils/http-error";
import { BloqueResponse } from "@models/bloque/bloque-response";
import { SedeResponse } from "@models/sede/sede-response";
import { SedesService } from "@features/sedes/services/sedes.service";
import { BloquesService } from "../../services/bloques.service";

@Component({
	selector: "app-bloques-page",
	imports: [ReactiveFormsModule],
	templateUrl: "./bloques.page.html",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BloquesPage implements OnInit {
	private readonly bloquesService = inject(BloquesService);
	private readonly sedesService = inject(SedesService);
	private readonly fb = inject(FormBuilder);

	protected readonly bloques = signal<BloqueResponse[]>([]);
	protected readonly sedes = signal<SedeResponse[]>([]);
	protected readonly filtro = signal("");
	protected readonly cargando = signal(true);
	protected readonly error = signal<string | null>(null);
	protected readonly mensajeExito = signal<string | null>(null);

	protected readonly modalAbierto = signal(false);
	protected readonly bloqueEditando = signal<BloqueResponse | null>(null);
	protected readonly guardando = signal(false);
	protected readonly errorFormulario = signal<string | null>(null);

	protected readonly formulario = this.fb.group({
		nombre: this.fb.nonNullable.control("", [Validators.required, Validators.maxLength(100)]),
		sedeId: this.fb.control<number | null>(null),
	});

	protected readonly bloquesFiltrados = computed(() => {
		const texto = this.filtro().trim().toLowerCase();
		const lista = this.bloques();

		if (texto.length === 0) {
			return lista;
		}

		return lista.filter(
			(bloque) =>
				bloque.nombre.toLowerCase().includes(texto) ||
				bloque.sedeNombre.toLowerCase().includes(texto),
		);
	});

	ngOnInit(): void {
		this.cargarSedes();
		this.cargarBloques();
	}

	protected filtrar(event: Event): void {
		this.filtro.set((event.target as HTMLInputElement).value);
	}

	protected abrirCrear(): void {
		this.bloqueEditando.set(null);
		this.errorFormulario.set(null);
		this.formulario.reset({ nombre: "", sedeId: null });
		this.modalAbierto.set(true);
	}

	protected abrirEditar(bloque: BloqueResponse): void {
		this.bloqueEditando.set(bloque);
		this.errorFormulario.set(null);
		this.formulario.reset({ nombre: bloque.nombre, sedeId: bloque.sedeId });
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
		const editando = this.bloqueEditando();

		if (editando === null && valores.sedeId === null) {
			this.errorFormulario.set("Seleccione una sede.");
			return;
		}

		this.guardando.set(true);
		const peticion$ =
			editando === null
				? this.bloquesService.registrar({
						nombre,
						sedeId: valores.sedeId as number,
					})
				: this.bloquesService.actualizar(editando.id, { nombre });

		peticion$.subscribe({
			next: () => {
				this.guardando.set(false);
				this.modalAbierto.set(false);
				this.mensajeExito.set(
					editando === null
						? "Bloque registrado correctamente."
						: "Bloque actualizado correctamente.",
				);
				this.cargarBloques();
			},
			error: (error: unknown) => {
				this.guardando.set(false);
				this.errorFormulario.set(mensajeError(error));
			},
		});
	}

	protected eliminar(bloque: BloqueResponse): void {
		if (!window.confirm(`¿Desea desactivar el bloque "${bloque.nombre}"?`)) {
			return;
		}

		this.mensajeExito.set(null);
		this.bloquesService.eliminar(bloque.id).subscribe({
			next: () => {
				this.mensajeExito.set("Bloque desactivado correctamente.");
				this.cargarBloques();
			},
			error: (error: unknown) => this.error.set(mensajeError(error)),
		});
	}

	protected campoInvalido(): boolean {
		const control = this.formulario.controls.nombre;
		return control.invalid && control.touched;
	}

	private cargarSedes(): void {
		this.sedesService.listar().subscribe({
			next: (sedes) => this.sedes.set(sedes),
			error: (error: unknown) => this.error.set(mensajeError(error)),
		});
	}

	private cargarBloques(): void {
		this.cargando.set(true);
		this.error.set(null);

		this.bloquesService.listar().subscribe({
			next: (bloques) => {
				this.bloques.set(bloques);
				this.cargando.set(false);
			},
			error: (error: unknown) => {
				this.cargando.set(false);
				this.error.set(mensajeError(error));
			},
		});
	}
}
