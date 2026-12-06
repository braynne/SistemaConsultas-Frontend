import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, throwError } from "rxjs";
import { SessionService } from "../services/session.service";

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
	const router = inject(Router);
	const sesion = inject(SessionService);

	return next(req).pipe(
		catchError((error: unknown) => {
			if (error instanceof HttpErrorResponse) {
				if (error.status === 401 && !req.url.includes("/auth/")) {
					sesion.cerrar();
					void router.navigate(["/auth/login"], {
						queryParams: { returnUrl: router.url },
					});
				} else if (error.status === 403 && router.url !== "/inicio") {
					void router.navigate(["/inicio"]);
				}
			}

			return throwError(() => error);
		}),
	);
};
