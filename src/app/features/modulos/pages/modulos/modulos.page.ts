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
import { ModuloResponse } from "@models/modulo/modulo-response";
import { ModulosService } from "../../services/modulos.service";

@Component({
	selector: "app-modulos-page",
	imports: [ReactiveFormsModule],
	templateUrl: "./modulos.page.html",
	styleUrl: "./modulos.page.css",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModulosPage implements OnInit {
	private readonly modulosService = inject(ModulosService);
	private readonly fb = inject(FormBuilder);

	protected readonly modulos = signal<ModuloResponse[]>([]);
	protected readonly filtro = signal("");
	protected readonly cargando = signal(true);
	protected readonly error = signal<string | null>(null);
	protected readonly mensajeExito = signal<string | null>(null);

	protected readonly modalAbierto = signal(false);
	protected readonly moduloEditando = signal<ModuloResponse | null>(null);
	protected readonly guardando = signal(false);
	protected readonly errorFormulario = signal<string | null>(null);

	protected readonly formulario = this.fb.nonNullable.group({
		nombre: ["", [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
		descripcion: [
			"",
			[Validators.required, Validators.minLength(10), Validators.maxLength(500)],
		],
	});

	protected readonly modulosFiltrados = computed(() => {
		const texto = this.filtro().trim().toLowerCase();
		const lista = this.modulos();

		if (texto.length === 0) {
			return lista;
		}

		return lista.filter(
			(modulo) =>
				modulo.nombre.toLowerCase().includes(texto) ||
				modulo.descripcion.toLowerCase().includes(texto),
		);
	});

	ngOnInit(): void {
		this.cargarModulos();
	}

	protected filtrar(event: Event): void {
		this.filtro.set((event.target as HTMLInputElement).value);
	}

	protected abrirCrear(): void {
		this.moduloEditando.set(null);
		this.errorFormulario.set(null);
		this.formulario.reset({ nombre: "", descripcion: "" });
		this.modalAbierto.set(true);
	}

	protected abrirEditar(modulo: ModuloResponse): void {
		this.moduloEditando.set(modulo);
		this.errorFormulario.set(null);
		this.formulario.reset({ nombre: modulo.nombre, descripcion: modulo.descripcion });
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
		const request = {
			nombre: valores.nombre.trim(),
			descripcion: valores.descripcion.trim(),
		};
		const editando = this.moduloEditando();
		this.guardando.set(true);

		const peticion$ =
			editando === null
				? this.modulosService.registrar(request)
				: this.modulosService.actualizar(editando.id, request);

		peticion$.subscribe({
			next: () => {
				this.guardando.set(false);
				this.modalAbierto.set(false);
				this.mensajeExito.set(
					editando === null
						? "Módulo registrado correctamente."
						: "Módulo actualizado correctamente.",
				);
				this.cargarModulos();
			},
			error: (error: unknown) => {
				this.guardando.set(false);
				this.errorFormulario.set(mensajeError(error));
			},
		});
	}

	protected eliminar(modulo: ModuloResponse): void {
		if (!window.confirm(`¿Desea desactivar el módulo "${modulo.nombre}"?`)) {
			return;
		}

		this.mensajeExito.set(null);
		this.modulosService.eliminar(modulo.id).subscribe({
			next: () => {
				this.mensajeExito.set("Módulo desactivado correctamente.");
				this.cargarModulos();
			},
			error: (error: unknown) => this.error.set(mensajeError(error)),
		});
	}

	protected campoInvalido(campo: "nombre" | "descripcion"): boolean {
		const control = this.formulario.controls[campo];
		return control.invalid && control.touched;
	}

	private cargarModulos(): void {
		this.cargando.set(true);
		this.error.set(null);

		this.modulosService.listar().subscribe({
			next: (modulos) => {
				this.modulos.set(modulos);
				this.cargando.set(false);
			},
			error: (error: unknown) => {
				this.cargando.set(false);
				this.error.set(mensajeError(error));
			},
		});
	}
}
