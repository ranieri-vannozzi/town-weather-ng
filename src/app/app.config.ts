import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { routeInputBinding, routes } from './app.routes';
import { PRIMEUI_LICENSE_KEY } from './theme/primeui-license';
import { WeatherPreset } from './theme/weather-preset';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideRouter(routes, routeInputBinding),
    providePrimeNG({
      theme: {
        preset: WeatherPreset,
        options: {
          // Keep identical to the @layer statement in styles.css.
          cssLayer: {
            name: 'primeng',
            order: 'properties, theme, base, primeng, components, utilities',
          },
        },
      },
      license: PRIMEUI_LICENSE_KEY,
    }),
  ],
};
