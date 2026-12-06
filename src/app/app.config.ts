import { registerLocaleData } from "@angular/common";
import localeEsCo from "@angular/common/locales/es-CO";
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from "@angular/core";
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from "@angular/router";

import { errorInterceptor } from "@core/interceptors/error.interceptor";
import { jwtInterceptor } from "@core/interceptors/jwt.interceptor";
import { routes } from "./app.routes";

registerLocaleData(localeEsCo, "es-CO");

export const appConfig: ApplicationConfig = {
	providers: [
		provideBrowserGlobalErrorListeners(),
		{ provide: LOCALE_ID, useValue: "es-CO" },
		provideRouter(
			routes,
			withComponentInputBinding(),
			withInMemoryScrolling({
				scrollPositionRestoration: "top",
				anchorScrolling: "enabled",
			}),
		),
		provideHttpClient(withInterceptors([jwtInterceptor, errorInterceptor])),
	],
};
