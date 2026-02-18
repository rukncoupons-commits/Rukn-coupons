import { Component, input, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Coupon, DataService } from '../../services/data.service';
import { ModalService } from '../../services/modal.service';
import { TrackingService } from '../../services/tracking.service';

@Component({
  selector: 'app-coupon-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Card Wrapper -->
    <div class="h-full group relative">
      
      <div class="bg-white rounded-3xl border-2 border-dashed border-gray-300 shadow-sm hover:shadow-xl hover:border-blue-400 hover:-translate-y-1 transition-all duration-300 p-5 h-full flex flex-col items-center text-center cursor-pointer relative overflow-hidden"
           (click)="onActionClick($event)">

        <!-- EXCLUSIVE BADGE (Corner) -->
        @if(coupon().isExclusive) {
           <div class="absolute top-0 right-0 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-2xl shadow-sm z-10">
             حصري
           </div>
        }

        <!-- Custom Badge Rule (Left Corner) -->
        @if(coupon()._ruleOverrides?.badge) {
           <div class="absolute top-0 left-0 bg-yellow-400 text-yellow-900 text-[10px] font-bold px-3 py-1 rounded-br-2xl shadow-sm z-10">
             {{ coupon()._ruleOverrides?.badge }}
           </div>
        }

        <!-- LOGO (Inside Flow) - Large size w-[84px] -->
        <div class="w-[84px] h-[84px] mb-3 rounded-full border border-gray-100 shadow-sm bg-white overflow-hidden p-1 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
           @if(store()) {
             <img [src]="store()?.logoUrl" [alt]="store()?.name" class="w-full h-full object-contain rounded-full">
           } @else {
              <span class="text-3xl">🛍️</span>
           }
        </div>

        <!-- Store Name & Category -->
        <h3 class="font-bold text-gray-900 text-sm mb-1">{{ store()?.name }}</h3>
        <p class="text-[10px] text-gray-400 font-medium mb-4">{{ getCategoryName() }}</p>

        <!-- DISCOUNT BADGE (Pill Shape) -->
        <div class="w-full bg-blue-50 text-blue-600 rounded-xl py-2 px-4 mb-4 transform transition-transform group-hover:scale-105">
           <!-- Reduced font size to text-lg -->
           <span class="font-bold text-lg tracking-tight block dir-ltr">
             {{ coupon().discountValue }}
           </span>
        </div>

        <!-- Description / Title -->
        <!-- Reduced font size from text-[13px] to text-xs -->
        <p class="text-gray-500 text-xs font-medium leading-relaxed line-clamp-2 mb-5 px-1">
           {{ coupon().title }}
        </p>

        <!-- ACTION BUTTON -->
        <button class="w-full font-bold py-3 rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 text-white mt-auto text-sm"
                [class]="coupon().code ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-200' : 'bg-gray-800 hover:bg-gray-900 shadow-gray-200'">
           @if (coupon().code) {
             <span>نسخ الكود</span>
             <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
           } @else {
             <span>تفعيل العرض</span>
             <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
           }
        </button>

        <!-- FOOTER: Expiry & Flags -->
        <div class="w-full flex items-center justify-between mt-4 pt-3 border-t border-gray-50 text-[10px] text-gray-400">
           
           <!-- Expiry (Hidden generic text) -->
           <div class="flex items-center gap-1">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <span>{{ getExpiryText() }}</span>
           </div>

           <!-- Flags -->
           <div class="flex items-center gap-1">
              @for (code of coupon().countryCodes; track code) {
                 <img [src]="'https://cdnjs.cloudflare.com/ajax/libs/flag-icons/7.2.3/flags/1x1/' + code + '.svg'" 
                      [title]="code"
                      class="w-3.5 h-3.5 rounded-full object-cover shadow-sm border border-gray-100">
              }
           </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .dir-ltr { direction: ltr; }
  `]
})
export class CouponCardComponent {
  coupon = input.required<Coupon>();
  dataService = inject(DataService);
  modalService = inject(ModalService);
  trackingService = inject(TrackingService);

  store = computed(() => {
    return this.dataService.stores().find(s => s.id === this.coupon().storeId);
  });

  getCategoryName(): string {
    const store = this.store();
    if (store && store.category) {
       const cat = this.dataService.categories().find(c => c.slug === store.category);
       return cat ? cat.name : 'متجر';
    }
    return 'عرض خاص';
  }

  getExpiryText(): string {
     // User requested to hide dates. Always return generic text.
     return 'لفترة محدودة'; 
  }

  onActionClick(event: Event) {
    event.stopPropagation();
    
    // Track Usage
    this.trackingService.trackConversion(this.coupon().code ? 'coupon' : 'deal', {
        id: this.coupon().id,
        title: this.coupon().title,
        storeName: this.store()?.name,
        discountValue: this.coupon().discountValue,
        affiliateLink: this.coupon().affiliateLink
    });
    this.dataService.incrementUsage(this.coupon().id);

    // Auto-copy code
    if (this.coupon().code) {
        navigator.clipboard.writeText(this.coupon().code!);
    }
    
    // Open Modal
    this.modalService.open(this.coupon());

    // Navigation logic
    if (!this.coupon().affiliateLink) {
        event.preventDefault();
    }
  }
}