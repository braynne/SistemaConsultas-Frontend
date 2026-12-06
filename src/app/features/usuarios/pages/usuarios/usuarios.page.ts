import {
	ChangeDetectionStrategy,
	Component,
	OnInit,
	computed,
	inject,
	signal,
} from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";

import { AuthService } from "@core/services/auth.service";
import { etiquetaRol } from "@core/utils/etiquetas";
import { mensajeError } from "@core/utils/http-error";
import { ProgramasService } from "@features/programas/services/programas.service";
import { Rol } from "@models/enums/rol.enum";
import { ProgramaAcademicoResponse } from "@models/programa/programa-academico-response";
import { UsuarioResponse } from "@models/usuario/usuario-response";
import { UsuariosService } from "../../services/usuarios.service";

@Component({
	selector: "app-usuarios-page",
	imports: [ReactiveFormsModule],
	templateUrl: "./usuarios.page.html",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuariosPage implements OnInit {
	private readonly usuariosService = inject(UsuariosService);
	private readonly programasService = inject(ProgramasService);
	private readonly auth = inject(AuthService);
	private readonly fb = inject(FormBuilder);

	protected readonly roles = Object.values(Rol);
	protected readonly Rol = Rol;
	protected readonly etiquetaRol = etiquetaRol;

	protected readonly usuarios = signal<UsuarioResponse[]>([]);
	protected readonly programas = signal<ProgramaAcademicoResponse[]>([]);
	protected readonly filtro = signal("");
	protected readonly filtroRol = signal<Rol | "">("");
	protected readonly cargando = signal(true);
	protected readonly error = signal<string | null>(null);
	protected readonly mensajeExito = signal<string | null>(null);

	protected readonly modalAbierto = signal(false);
	protected readonly usuarioEditando = signal<UsuarioResponse | null>(null);
	protected readonly guardando = signal(false);
	protected readonly errorFormulario = signal<string | null>(null);

	protected readonly modalCrear = signal(false);
	protected readonly creando = signal(false);
	protected readonly errorCrear = signal<string | null>(null);

	protected readonly formulario = this.fb.group({
		nombre: this.fb.nonNullable.control("", [Validators.required, Validators.maxLength(100)]),
		apellido: this.fb.nonNullable.control("", [Validators.required, Validators.maxLength(100)]),
		correo: this.fb.nonNullable.control("", [Validators.required, Validators.email]),
		programaId: this.fb.control<number | null>(null),
	});

	protected readonly formularioCrear = this.fb.group({
		identificacion: this.fb.nonNullable.control("", [
			Validators.required,
			Validators.maxLength(20),
		]),
		nombre: this.fb.nonNullable.control("", [Validators.required, Validators.maxLength(100)]),
		apellido: this.fb.nonNullable.control("", [Validators.required, Validators.maxLength(100)]),
		correo: this.fb.nonNullable.control("", [Validators.required, Validators.email]),
		password: this.fb.nonNullable.control("", [
			Validators.required,
			Validators.minLength(8),
			Validators.maxLength(100),
		]),
		rol: this.fb.nonNullable.control<Rol>(Rol.ESTUDIANTE),
		programaId: this.fb.control<number | null>(null),
	});

	protected readonly rolNuevo = toSignal(this.formularioCrear.controls.rol.valueChanges, {
		initialValue: Rol.ESTUDIANTE,
	});

	protected readonly usuariosFiltrados = computed(() => {
		const texto = this.filtro().trim().toLowerCase();
		const rol = this.filtroRol();
		let lista = this.usuarios();

		if (rol !== "") {
			lista = lista.filter((usuario) => usuario.rol === rol);
		}

		if (texto.length === 0) {
			return lista;
		}

		return lista.filter(
			(usuario) =>
				usuario.nombre.toLowerCase().includes(texto) ||
				usuario.apellido.toLowerCase().includes(texto) ||
				usuario.correo.toLowerCase().includes(texto) ||
				usuario.identificacion.toLowerCase().includes(texto),
		);
	});

	protected readonly rolEditando = computed(() => this.usuarioEditando()?.rol ?? null);
	protected readonly rolEtiqueta = computed(() => {
		const rol = this.rolEditando();
		return rol === null ? "" : etiquetaRol(rol);
	});

	ngOnInit(): void {
		this.cargarProgramas();
		this.cargarUsuarios();
	}

	protected filtrar(event: Event): void {
		this.filtro.set((event.target as HTMLInputElement).value);
	}

	protected filtrarPorRol(event: Event): void {
		this.filtroRol.set((event.target as HTMLSelectElement).value as Rol | "");
	}

	protected abrirCrear(): void {
		this.errorCrear.set(null);
		this.formularioCrear.reset({
			identificacion: "",
			nombre: "",
			apellido: "",
			correo: "",
			password: "",
			rol: Rol.ESTUDIANTE,
			programaId: null,
		});
		this.modalCrear.set(true);
	}

	protected cerrarCrear(): void {
		if (!this.creando()) {
			this.modalCrear.set(false);
			this.errorCrear.set(null);
		}
	}

	protected crear(): void {
		this.errorCrear.set(null);

		if (this.formularioCrear.invalid) {
			this.formularioCrear.markAllAsTouched();
			return;
		}

		const valores = this.formularioCrear.getRawValue();
		const programaId = valores.rol === Rol.ESTUDIANTE ? valores.programaId : null;

		if (valores.rol === Rol.ESTUDIANTE && programaId === null) {
			this.errorCrear.set("Seleccione el programa académico del estudiante.");
			return;
		}

		this.creando.set(true);
		this.auth
			.registrar({
				identificacion: valores.identificacion.trim(),
				nombre: valores.nombre.trim(),
				apellido: valores.apellido.trim(),
				correo: valores.correo.trim(),
				password: valores.password,
				rol: valores.rol,
				programaId: programaId ?? undefined,
			})
			.subscribe({
				next: () => {
					this.creando.set(false);
					this.modalCrear.set(false);
					this.mensajeExito.set("Usuario registrado correctamente.");
					this.cargarUsuarios();
				},
				error: (error: unknown) => {
					this.creando.set(false);
					this.errorCrear.set(mensajeError(error));
				},
			});
	}

	protected abrirEditar(usuario: UsuarioResponse): void {
		this.usuarioEditando.set(usuario);
		this.errorFormulario.set(null);
		this.formulario.reset({
			nombre: usuario.nombre,
			apellido: usuario.apellido,
			correo: usuario.correo,
			programaId: usuario.programaId,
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

		const editando = this.usuarioEditando();
		if (editando === null) {
			return;
		}

		const valores = this.formulario.getRawValue();
		const programaId = editando.rol === Rol.ESTUDIANTE ? valores.programaId : null;

		if (editando.rol === Rol.ESTUDIANTE && programaId === null) {
			this.errorFormulario.set("Seleccione el programa académico del estudiante.");
			return;
		}

		this.guardando.set(true);
		this.usuariosService
			.actualizar(editando.id, {
				nombre: valores.nombre.trim(),
				apellido: valores.apellido.trim(),
				correo: valores.correo.trim(),
				programaId,
			})
			.subscribe({
				next: () => {
					this.guardando.set(false);
					this.modalAbierto.set(false);
					this.mensajeExito.set("Usuario actualizado correctamente.");
					this.cargarUsuarios();
				},
				error: (error: unknown) => {
					this.guardando.set(false);
					this.errorFormulario.set(mensajeError(error));
				},
			});
	}

	protected eliminar(usuario: UsuarioResponse): void {
		const nombreCompleto = `${usuario.nombre} ${usuario.apellido}`;
		if (!window.confirm(`¿Desea desactivar el usuario "${nombreCompleto}"?`)) {
			return;
		}

		this.mensajeExito.set(null);
		this.usuariosService.eliminar(usuario.id).subscribe({
			next: () => {
				this.mensajeExito.set("Usuario desactivado correctamente.");
				this.cargarUsuarios();
			},
			error: (error: unknown) => this.error.set(mensajeError(error)),
		});
	}

	protected campoInvalido(campo: "nombre" | "apellido" | "correo"): boolean {
		const control = this.formulario.controls[campo];
		return control.invalid && control.touched;
	}

	protected campoCrearInvalido(
		campo: "identificacion" | "nombre" | "apellido" | "correo" | "password",
	): boolean {
		const control = this.formularioCrear.controls[campo];
		return control.invalid && control.touched;
	}

	private cargarProgramas(): void {
		this.programasService.listar().subscribe({
			next: (programas) => this.programas.set(programas),
			error: (error: unknown) => this.error.set(mensajeError(error)),
		});
	}

	private cargarUsuarios(): void {
		this.cargando.set(true);
		this.error.set(null);

		this.usuariosService.listar().subscribe({
			next: (usuarios) => {
				this.usuarios.set(usuarios);
				this.cargando.set(false);
			},
			error: (error: unknown) => {
				this.cargando.set(false);
				this.error.set(mensajeError(error));
			},
		});
	}
}
