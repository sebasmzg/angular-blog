import { NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { Auth } from './services/auth';
import { Api } from './services/api';
import { Storage } from './services/storage';
import { authInterceptor } from './interceptors/auth-interceptor';
import { errorInterceptor } from './interceptors/error-interceptor';
import { NotFound } from './pages/not-found/not-found';
import { MatButtonModule } from '@angular/material/button';

@NgModule({
  declarations: [
    NotFound
  ],
  imports: [CommonModule, MatButtonModule],
  providers: [
    Auth,
    Api,
    Storage,
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
  ],
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
    if (parentModule) {
      throw new Error('CoreModule is already loaded. Import it in the AppModule only.');
    }
  }
}
