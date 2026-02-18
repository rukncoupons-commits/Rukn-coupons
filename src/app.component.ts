import { Component, inject, OnInit, effect } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CouponModalComponent } from './components/coupon-modal/coupon-modal.component';
import { ModalService } from './services/modal.service';
import { ToastService } from './services/toast.service';
import { TrackingService } from './services/tracking.service';
import { DataService } from './services/data.service';
import { SeoService } from './services/seo.service';
import { filter } from 'rxjs/operators';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, CouponModalComponent],
  template: `
    <router-outlet></router-outlet>
    
    <!-- Modal Container -->
    @if(modalService.isModalOpen() && modalService.currentCoupon()) {
      <app-coupon-modal 
        [coupon]="modalService.currentCoupon()!" 
        (closeModal)="modalService.close()">
      </app-coupon-modal>
    }

    <!-- Toast Notification Container -->
    <div class="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="pointer-events-auto bg-white rounded-lg shadow-lg border-r-4 p-4 min-w-[280px] max-w-sm flex items-center justify-between gap-3 animate-slide-in transform transition-all duration-300"
             [class.border-green-500]="toast.type === 'success'"
             [class.border-red-500]="toast.type === 'error'"
             [class.border-blue-500]="toast.type === 'info'"
             [class.border-yellow-500]="toast.type === 'warning'">
           
           <div class="flex items-center gap-3">
             <!-- Icon -->
             <div class="shrink-0">
               @if(toast.type === 'success') { <span class="text-green-500 text-xl">✓</span> }
               @else if(toast.type === 'error') { <span class="text-red-500 text-xl">✕</span> }
               @else { <span class="text-blue-500 text-xl">ℹ️</span> }
             </div>
             
             <!-- Message -->
             <p class="text-sm font-medium text-gray-800">{{ toast.message }}</p>
           </div>

           <!-- Close -->
           <button (click)="toastService.remove(toast.id)" class="text-gray-400 hover:text-gray-600 transition-colors">
             <span class="text-lg">×</span>
           </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .animate-slide-in { animation: slideIn 0.4s cubic-bezier(0.2, 0.8, 0.2, 1); }
    @keyframes slideIn { from { opacity: 0; transform: translateY(20px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
  `]
})
export class AppComponent implements OnInit {
  modalService = inject(ModalService);
  toastService = inject(ToastService);
  trackingService = inject(TrackingService);
  dataService = inject(DataService);
  seoService = inject(SeoService);
  router: Router = inject(Router);
  titleService: Title = inject(Title);

  constructor() {
    // 1. Dynamic Hreflang Updates on Route Change
    effect(() => {
       // We monitor countries loading to ensure we have codes available
       const countries = this.dataService.countries();
       // Note: We don't have direct access to current route signal in effect easily without Router
       // So we rely on the subscription below for URL updates, but we need countries loaded.
    });
  }

  ngOnInit() {
    // Track Page Views & Update Hreflang
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
       const url = event.urlAfterRedirects;
       
       // 1. Track Page View
       // Timeout to ensure title is updated by other components
       setTimeout(() => {
         this.trackingService.trackPageView(url, this.titleService.getTitle());
         
         // 2. Update Hreflang Tags (SEO)
         if (this.dataService.countries().length > 0) {
            this.seoService.updateHreflangTags(this.dataService.countries(), url);
         }
       }, 100);
    });
  }
}