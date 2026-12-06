import { HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { SessionService } from "../services/session.service";

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
	const sesion = inject(SessionService);
	const token = sesion.token();

	if (!token || req.url.includes("/auth/") || req.headers.has("Authorization")) {
		return next(req);
	}

	return next(
		req.clone({
			setHeaders: { Authorization: `Bearer ${token}` },
		}),
	);
};
