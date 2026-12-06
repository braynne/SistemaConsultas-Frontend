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
import { SedeResponse } from "@models/sede/sede-response";
import { SedesService } from "../../services/sedes.service";

@Component({
	selector: "app-sedes-page",
	imports: [ReactiveFormsModule],
	templateUrl: "./sedes.page.html",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SedesPage implements OnInit {
	private readonly sedesService = inject(SedesService);
	private readonly fb = inject(FormBuilder);

	protected readonly sedes = signal<SedeResponse[]>([]);
	protected readonly filtro = signal("");
	protected readonly cargando = signal(true);
	protected readonly error = signal<string | null>(null);
	protected readonly mensajeExito = signal<string | null>(null);

	protected readonly modalAbierto = signal(false);
	protected readonly sedeEditando = signal<SedeResponse | null>(null);
	protected readonly guardando = signal(false);
	protected readonly errorFormulario = signal<string | null>(null);

	protected readonly formulario = this.fb.nonNullable.group({
		nombre: ["", [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
	});

	protected readonly sedesFiltradas = computed(() => {
		const texto = this.filtro().trim().toLowerCase();
		const lista = this.sedes();

		if (texto.length === 0) {
			return lista;
		}

		return lista.filter((sede) => sede.nombre.toLowerCase().includes(texto));
	});

	ngOnInit(): void {
		this.cargarSedes();
	}

	protected filtrar(event: Event): void {
		this.filtro.set((event.target as HTMLInputElement).value);
	}

	protected abrirCrear(): void {
		this.sedeEditando.set(null);
		this.errorFormulario.set(null);
		this.formulario.reset({ nombre: "" });
		this.modalAbierto.set(true);
	}

	protected abrirEditar(sede: SedeResponse): void {
		this.sedeEditando.set(sede);
		this.errorFormulario.set(null);
		this.formulario.reset({ nombre: sede.nombre });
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

		const nombre = this.formulario.getRawValue().nombre.trim();
		const editando = this.sedeEditando();
		this.guardando.set(true);

		const peticion$ =
			editando === null
				? this.sedesService.registrar({ nombre })
				: this.sedesService.actualizar(editando.id, { nombre });

		peticion$.subscribe({
			next: () => {
				this.guardando.set(false);
				this.modalAbierto.set(false);
				this.mensajeExito.set(
					editando === null
						? "Sede registrada correctamente."
						: "Sede actualizada correctamente.",
				);
				this.cargarSedes();
			},
			error: (error: unknown) => {
				this.guardando.set(false);
				this.errorFormulario.set(mensajeError(error));
			},
		});
	}

	protected eliminar(sede: SedeResponse): void {
		if (!window.confirm(`¿Desea desactivar la sede "${sede.nombre}"?`)) {
			return;
		}

		this.mensajeExito.set(null);
		this.sedesService.eliminar(sede.id).subscribe({
			next: () => {
				this.mensajeExito.set("Sede desactivada correctamente.");
				this.cargarSedes();
			},
			error: (error: unknown) => this.error.set(mensajeError(error)),
		});
	}

	protected campoInvalido(): boolean {
		const control = this.formulario.controls.nombre;
		return control.invalid && control.touched;
	}

	private cargarSedes(): void {
		this.cargando.set(true);
		this.error.set(null);

		this.sedesService.listar().subscribe({
			next: (sedes) => {
				this.sedes.set(sedes);
				this.cargando.set(false);
			},
			error: (error: unknown) => {
				this.cargando.set(false);
				this.error.set(mensajeError(error));
			},
		});
	}
}
