import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";

import { AuthService } from "@core/services/auth.service";
import { mensajeError } from "@core/utils/http-error";

@Component({
	selector: "app-login-page",
	imports: [ReactiveFormsModule, RouterLink],
	templateUrl: "./login.page.html",
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
	private readonly auth = inject(AuthService);
	private readonly router = inject(Router);
	private readonly route = inject(ActivatedRoute);
	private readonly fb = inject(FormBuilder);

	protected readonly formulario = this.fb.nonNullable.group({
		correo: ["", [Validators.required, Validators.email]],
		password: ["", [Validators.required]],
	});

	protected readonly cargando = signal(false);
	protected readonly error = signal<string | null>(null);
	protected readonly avisoSesion = signal<string | null>(
		this.route.snapshot.queryParamMap.get("motivo") === "sesion-cerrada"
			? "La sesión se cerró. Ingrese de nuevo para continuar."
			: null,
	);

	protected ingresar(): void {
		this.error.set(null);
		this.avisoSesion.set(null);

		if (this.formulario.invalid) {
			this.formulario.markAllAsTouched();
			return;
		}

		this.cargando.set(true);
		this.auth.iniciarSesion(this.formulario.getRawValue()).subscribe({
			next: () => {
				this.cargando.set(false);
				const returnUrl = this.route.snapshot.queryParamMap.get("returnUrl");
				void this.router.navigateByUrl(returnUrl ?? "/inicio");
			},
			error: (error: unknown) => {
				this.cargando.set(false);
				this.error.set(mensajeError(error));
			},
		});
	}

	protected campoInvalido(campo: "correo" | "password"): boolean {
		const control = this.formulario.controls[campo];
		return control.invalid && control.touched;
	}
}
