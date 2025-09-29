import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);
  const notificationService = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'حدث خطأ غير متوقع';

      if (error.error instanceof ErrorEvent) {
        // Client-side error
        errorMessage = error.error.message;
      } else {
        // Server-side error
        switch (error.status) {
          case 401:
            errorMessage = 'غير مصرح لك بالوصول';
            authService.logout();
            router.navigate(['/login']);
            break;
          case 403:
            errorMessage = 'ليس لديك صلاحية للوصول إلى هذا المورد';
            break;
          case 404:
            errorMessage = 'المورد المطلوب غير موجود';
            break;
          case 500:
            errorMessage = 'خطأ في الخادم الداخلي';
            break;
          default:
            errorMessage = error.error?.message || `خطأ ${error.status}: ${error.statusText}`;
        }
      }

      notificationService.showError('خطأ', errorMessage);
      return throwError(() => error);
    })
  );
};
