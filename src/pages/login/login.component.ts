import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans dir-rtl" dir="rtl">
      <div class="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        
        <!-- Header -->
        <div class="bg-blue-600 p-8 text-center">
          <div class="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <span class="text-3xl">🔐</span>
          </div>
          <h2 class="text-2xl font-bold text-white mb-1">تسجيل الدخول</h2>
          <p class="text-blue-100 text-sm">لوحة تحكم ركن الكوبونات</p>
        </div>

        <!-- Form -->
        <div class="p-8">
          <form (ngSubmit)="onSubmit()" class="space-y-6">
            
            <div class="space-y-4">
              <!-- Username Field -->
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-2">اسم المستخدم</label>
                <div class="relative">
                  <input type="text" 
                         [(ngModel)]="username" 
                         name="username"
                         placeholder="أدخل اسم المستخدم..." 
                         class="w-full bg-white text-slate-900 px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-left dir-ltr pl-10"
                         [class.border-red-300]="error()">
                  <div class="absolute left-3 top-3.5 text-slate-400">
                    <span class="text-lg">👤</span>
                  </div>
                </div>
              </div>

              <!-- Password Field -->
              <div>
                <label class="block text-sm font-bold text-slate-700 mb-2">كلمة المرور</label>
                <div class="relative">
                  <input [type]="showPassword() ? 'text' : 'password'" 
                         [(ngModel)]="password" 
                         name="password"
                         placeholder="أدخل كلمة المرور..." 
                         class="w-full bg-white text-slate-900 px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-left dir-ltr pl-10"
                         [class.border-red-300]="error()">
                  
                  <button type="button" (click)="togglePassword()" class="absolute left-3 top-3.5 text-slate-400 hover:text-slate-600">
                    <span class="text-lg">{{ showPassword() ? '👁️' : '👁️‍🗨️' }}</span>
                  </button>
                </div>
              </div>
              
              @if (error()) {
                <div class="flex items-center gap-2 text-red-500 text-sm font-medium animate-shake bg-red-50 p-3 rounded-lg border border-red-100">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  <span>اسم المستخدم أو كلمة المرور غير صحيحة</span>
                </div>
              }
            </div>

            <button type="submit" 
                    [disabled]="isLoading() || !username || !password"
                    class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-200 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              @if (isLoading()) {
                <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                جاري التحقق...
              } @else {
                دخول
              }
            </button>

          </form>

          <div class="mt-6 text-center">
            <a routerLink="/" class="text-sm text-slate-400 hover:text-slate-600 transition-colors">العودة للصفحة الرئيسية</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
    @keyframes shake { 10%, 90% { transform: translate3d(-1px, 0, 0); } 20%, 80% { transform: translate3d(2px, 0, 0); } 30%, 50%, 70% { transform: translate3d(-4px, 0, 0); } 40%, 60% { transform: translate3d(4px, 0, 0); } }
  `]
})
export class LoginComponent {
  authService = inject(AuthService);
  router: Router = inject(Router);

  username = '';
  password = '';
  error = signal(false);
  isLoading = signal(false);
  showPassword = signal(false);

  togglePassword() {
    this.showPassword.update(v => !v);
  }

  async onSubmit() {
    if (!this.username || !this.password) return;
    
    this.isLoading.set(true);
    this.error.set(false);

    try {
      const success = await this.authService.login(this.username, this.password);
      if (success) {
        this.router.navigate(['/admin']);
      } else {
        this.error.set(true);
      }
    } catch (e) {
      this.error.set(true);
    } finally {
      this.isLoading.set(false);
    }
  }
}