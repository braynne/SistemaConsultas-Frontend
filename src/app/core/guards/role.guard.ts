import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { Rol } from "@models/enums/rol.enum";
import { SessionService } from "../services/session.service";

export const roleGuard: CanActivateFn = (route) => {
	const sesion = inject(SessionService);
	const router = inject(Router);

	if (!sesion.estaAutenticado()) {
		return router.createUrlTree(["/auth/login"]);
	}

	const rolesPermitidos = route.data["roles"] as Rol[] | undefined;
	if (!rolesPermitidos || rolesPermitidos.length === 0) {
		return true;
	}

	const rol = sesion.rol();
	return rol !== null && rolesPermitidos.includes(rol) ? true : router.createUrlTree(["/inicio"]);
};
