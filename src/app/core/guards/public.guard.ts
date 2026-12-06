import { inject } from "@angular/core";
import { CanMatchFn, Router } from "@angular/router";
import { SessionService } from "../services/session.service";

export const publicGuard: CanMatchFn = () => {
	const sesion = inject(SessionService);
	const router = inject(Router);

	return sesion.estaAutenticado() ? router.createUrlTree(["/inicio"]) : true;
};
