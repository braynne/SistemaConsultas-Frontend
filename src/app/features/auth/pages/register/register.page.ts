import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { RouterLink } from "@angular/router";

import { AuthService } from "@core/services/auth.service";
import { mensajeError } from "@core/utils/http-error";
import { ProgramasService } from "@features/programas/services/programas.service";
import { Rol } from "@models/enums/rol.enum";
import { ProgramaAcademicoResponse } from "@models/programa/programa-academico-response";

type CampoRegistro =
	"identificacion" | "nombre" | "apellido" | "correo" | "password" | "programaId";

@Component({
	selector: "app-register-page",
	imports: [ReactiveFormsModule, RouterLink],
	templateUrl: "./register.page.html",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPage implements OnInit {
	private readonly auth = inject(AuthService);
	private readonly programasService = inject(ProgramasService);
	private readonly fb = inject(FormBuilder);

	protected readonly formulario = this.fb.group({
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
		programaId: this.fb.control<number | null>(null, [Validators.required]),
	});

	protected readonly programas = signal<ProgramaAcademicoResponse[]>([]);
	protected readonly cargandoProgramas = signal(true);
	protected readonly errorProgramas = signal<string | null>(null);
	protected readonly cargando = signal(false);
	protected readonly error = signal<string | null>(null);
	protected readonly exito = signal<string | null>(null);

	ngOnInit(): void {
		this.cargarProgramas();
	}

	protected registrar(): void {
		this.error.set(null);
		this.exito.set(null);

		if (this.formulario.invalid) {
			this.formulario.markAllAsTouched();
			return;
		}

		const valores = this.formulario.getRawValue();
		if (valores.programaId === null) {
			this.error.set("Seleccione un programa académico.");
			return;
		}

		this.cargando.set(true);
		this.auth
			.registrar({
				identificacion: valores.identificacion.trim(),
				nombre: valores.nombre.trim(),
				apellido: valores.apellido.trim(),
				correo: valores.correo.trim(),
				password: valores.password,
				rol: Rol.ESTUDIANTE,
				programaId: valores.programaId,
			})
			.subscribe({
				next: (mensaje) => {
					this.cargando.set(false);
					this.exito.set(
						mensaje.trim().length > 0
							? mensaje
							: "Estudiante registrado correctamente. Ya puede iniciar sesión.",
					);
					this.formulario.reset({
						identificacion: "",
						nombre: "",
						apellido: "",
						correo: "",
						password: "",
						programaId: null,
					});
				},
				error: (error: unknown) => {
					this.cargando.set(false);
					this.error.set(mensajeError(error));
				},
			});
	}

	protected campoInvalido(campo: CampoRegistro): boolean {
		const control = this.formulario.controls[campo];
		return control.invalid && control.touched;
	}

	private cargarProgramas(): void {
		this.programasService.listar().subscribe({
			next: (programas) => {
				this.programas.set(programas);
				this.cargandoProgramas.set(false);
			},
			error: (error: unknown) => {
				this.cargandoProgramas.set(false);
				this.errorProgramas.set(
					`${mensajeError(error)} No se pudieron cargar los programas académicos.`,
				);
			},
		});
	}
}
