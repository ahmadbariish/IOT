import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/components/header/header.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
import { NotificationToastComponent } from './shared/components/notification-toast/notification-toast.component';
import { ThemeService } from './core/services/theme.service';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, SidebarComponent, NotificationToastComponent],
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900" [class.dark]="isDarkMode">
      <div class="flex">
        <!-- Sidebar -->
        <app-sidebar class="fixed inset-y-0 right-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out" 
                     [class.translate-x-0]="sidebarOpen" 
                     [class.translate-x-full]="!sidebarOpen"></app-sidebar>
        
        <!-- Main content -->
        <div class="flex-1 flex flex-col min-h-screen" [class.mr-64]="sidebarOpen">
          <!-- Header -->
          <app-header (toggleSidebar)="toggleSidebar()"></app-header>
          
          <!-- Page content -->
          <main class="flex-1 p-6">
            <router-outlet></router-outlet>
          </main>
        </div>
      </div>
      
      <!-- Notification Toast -->
      <app-notification-toast></app-notification-toast>
    </div>
  `,
  styles: []
})
export class AppComponent implements OnInit {
  title = 'لوحة تحكم إنترنت الأشياء';
  isDarkMode = false;
  sidebarOpen = true;

  constructor(
    private themeService: ThemeService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.themeService.isDarkMode$.subscribe(isDark => {
      this.isDarkMode = isDark;
    });
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }
}
