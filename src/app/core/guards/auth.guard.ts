import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { SessionService } from "../services/session.service";

export const authGuard: CanActivateFn = (_route, state) => {
	const sesion = inject(SessionService);
	const router = inject(Router);

	if (sesion.estaAutenticado()) {
		return true;
	}

	return router.createUrlTree(["/auth/login"], {
		queryParams: { returnUrl: state.url },
	});
};
