import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';
import { SignalRService } from '../../../core/services/signalr.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div class="px-6 py-4">
        <div class="flex items-center justify-between">
          <!-- Left side - Menu button and title -->
          <div class="flex items-center space-x-4 rtl:space-x-reverse">
            <button 
              (click)="onToggleSidebar()"
              class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
              aria-label="فتح/إغلاق القائمة">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
              </svg>
            </button>
            
            <h1 class="text-xl font-bold text-gray-900 dark:text-gray-100">
              لوحة تحكم إنترنت الأشياء
            </h1>
          </div>

          <!-- Right side - Controls and user menu -->
          <div class="flex items-center space-x-4 rtl:space-x-reverse">
            <!-- Connection status -->
            <div class="flex items-center space-x-2 rtl:space-x-reverse">
              <div 
                class="w-2 h-2 rounded-full"
                [class]="connectionStatusClass">
              </div>
              <span class="text-sm text-gray-600 dark:text-gray-400">
                {{ connectionStatusText }}
              </span>
            </div>

            <!-- Theme toggle -->
            <button 
              (click)="toggleTheme()"
              class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
              [attr.aria-label]="isDarkMode ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع المظلم'">
              <svg *ngIf="!isDarkMode" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
              </svg>
              <svg *ngIf="isDarkMode" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
              </svg>
            </button>

            <!-- User menu -->
            <div class="relative" #userMenu>
              <button 
                (click)="toggleUserMenu()"
                class="flex items-center space-x-2 rtl:space-x-reverse p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                <div class="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
                  <span class="text-white text-sm font-medium">
                    {{ currentUser?.username?.charAt(0)?.toUpperCase() }}
                  </span>
                </div>
                <span class="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {{ currentUser?.username }}
                </span>
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>

              <!-- Dropdown menu -->
              <div 
                *ngIf="showUserMenu"
                class="absolute left-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
                <div class="py-1">
                  <div class="px-4 py-2 text-sm text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                    {{ currentUser?.role === 'Admin' ? 'مدير' : 'مشغل' }}
                  </div>
                  <button 
                    (click)="logout()"
                    class="w-full text-right px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                    تسجيل الخروج
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: []
})
export class HeaderComponent {
  @Output() toggleSidebar = new EventEmitter<void>();

  isDarkMode = false;
  showUserMenu = false;
  currentUser = this.authService.getCurrentUser();
  connectionState = 'Disconnected';

  constructor(
    private authService: AuthService,
    private themeService: ThemeService,
    private signalRService: SignalRService,
    private router: Router
  ) {
    this.themeService.isDarkMode$.subscribe(isDark => {
      this.isDarkMode = isDark;
    });

    this.signalRService.connectionState$.subscribe(state => {
      this.connectionState = state.toString();
    });
  }

  onToggleSidebar(): void {
    this.toggleSidebar.emit();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  get connectionStatusClass(): string {
    switch (this.connectionState) {
      case 'Connected':
        return 'bg-success-500';
      case 'Connecting':
      case 'Reconnecting':
        return 'bg-warning-500 animate-pulse';
      case 'Disconnected':
        return 'bg-danger-500';
      default:
        return 'bg-gray-500';
    }
  }

  get connectionStatusText(): string {
    switch (this.connectionState) {
      case 'Connected':
        return 'متصل';
      case 'Connecting':
        return 'جاري الاتصال...';
      case 'Reconnecting':
        return 'إعادة الاتصال...';
      case 'Disconnected':
        return 'غير متصل';
      default:
        return 'غير معروف';
    }
  }
}
