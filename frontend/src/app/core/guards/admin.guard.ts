import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const notificationService = inject(NotificationService);

  if (authService.isAdmin()) {
    return true;
  }

  notificationService.showError('خطأ في الصلاحيات', 'ليس لديك صلاحية للوصول إلى هذه الصفحة');
  router.navigate(['/dashboard']);
  return false;
};
