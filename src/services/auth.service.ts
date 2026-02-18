import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from './data.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private router: Router = inject(Router);
  private dataService = inject(DataService);
  
  // Signal to track login state
  readonly isLoggedIn = signal<boolean>(this.checkInitialStatus());

  private checkInitialStatus(): boolean {
    return !!localStorage.getItem('admin_token');
  }

  async login(username: string, pass: string): Promise<boolean> {
    const isValid = await this.dataService.verifyCredentials(username, pass);
    
    if (isValid) {
      localStorage.setItem('admin_token', 'valid_session');
      this.isLoggedIn.set(true);
      return true;
    }
    return false;
  }

  logout() {
    localStorage.removeItem('admin_token');
    this.isLoggedIn.set(false);
    this.router.navigate(['/login']);
  }
}