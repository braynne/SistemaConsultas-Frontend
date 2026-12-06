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
import { ProgramaAcademicoResponse } from "@models/programa/programa-academico-response";
import { ProgramasService } from "../../services/programas.service";

@Component({
	selector: "app-programas-page",
	imports: [ReactiveFormsModule],
	templateUrl: "./programas.page.html",
	styleUrl: "./programas.page.css",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgramasPage implements OnInit {
	private readonly programasService = inject(ProgramasService);
	private readonly fb = inject(FormBuilder);

	protected readonly programas = signal<ProgramaAcademicoResponse[]>([]);
	protected readonly filtro = signal("");
	protected readonly cargando = signal(true);
	protected readonly error = signal<string | null>(null);
	protected readonly mensajeExito = signal<string | null>(null);

	protected readonly modalAbierto = signal(false);
	protected readonly programaEditando = signal<ProgramaAcademicoResponse | null>(null);
	protected readonly guardando = signal(false);
	protected readonly errorFormulario = signal<string | null>(null);

	protected readonly formulario = this.fb.nonNullable.group({
		nombre: ["", [Validators.required, Validators.minLength(4), Validators.maxLength(100)]],
	});

	protected readonly programasFiltrados = computed(() => {
		const texto = this.filtro().trim().toLowerCase();
		const lista = this.programas();

		if (texto.length === 0) {
			return lista;
		}

		return lista.filter((programa) => programa.nombre.toLowerCase().includes(texto));
	});

	ngOnInit(): void {
		this.cargarProgramas();
	}

	protected filtrar(event: Event): void {
		const objetivo = event.target as HTMLInputElement;
		this.filtro.set(objetivo.value);
	}

	protected abrirCrear(): void {
		this.programaEditando.set(null);
		this.errorFormulario.set(null);
		this.formulario.reset({ nombre: "" });
		this.modalAbierto.set(true);
	}

	protected abrirEditar(programa: ProgramaAcademicoResponse): void {
		this.programaEditando.set(programa);
		this.errorFormulario.set(null);
		this.formulario.reset({ nombre: programa.nombre });
		this.modalAbierto.set(true);
	}

	protected cerrarModal(): void {
		if (this.guardando()) {
			return;
		}

		this.modalAbierto.set(false);
		this.errorFormulario.set(null);
	}

	protected guardar(): void {
		this.errorFormulario.set(null);

		if (this.formulario.invalid) {
			this.formulario.markAllAsTouched();
			return;
		}

		const nombre = this.formulario.getRawValue().nombre.trim();
		const editando = this.programaEditando();
		this.guardando.set(true);

		const peticion$ =
			editando === null
				? this.programasService.registrar({ nombre })
				: this.programasService.actualizar(editando.id, { nombre });

		peticion$.subscribe({
			next: () => {
				this.guardando.set(false);
				this.modalAbierto.set(false);
				this.mensajeExito.set(
					editando === null
						? "Programa registrado correctamente."
						: "Programa actualizado correctamente.",
				);
				this.cargarProgramas();
			},
			error: (error: unknown) => {
				this.guardando.set(false);
				this.errorFormulario.set(mensajeError(error));
			},
		});
	}

	protected eliminar(programa: ProgramaAcademicoResponse): void {
		const confirmado = window.confirm(`¿Desea desactivar el programa "${programa.nombre}"?`);
		if (!confirmado) {
			return;
		}

		this.mensajeExito.set(null);
		this.programasService.eliminar(programa.id).subscribe({
			next: () => {
				this.mensajeExito.set("Programa desactivado correctamente.");
				this.cargarProgramas();
			},
			error: (error: unknown) => this.error.set(mensajeError(error)),
		});
	}

	protected campoInvalido(): boolean {
		const control = this.formulario.controls.nombre;
		return control.invalid && control.touched;
	}

	private cargarProgramas(): void {
		this.cargando.set(true);
		this.error.set(null);

		this.programasService.listar().subscribe({
			next: (programas) => {
				this.programas.set(programas);
				this.cargando.set(false);
			},
			error: (error: unknown) => {
				this.cargando.set(false);
				this.error.set(mensajeError(error));
			},
		});
	}
}
