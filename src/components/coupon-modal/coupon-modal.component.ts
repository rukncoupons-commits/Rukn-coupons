import { Component, input, output, inject, signal, computed, effect, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Coupon, DataService } from '../../services/data.service';
import { TrackingService } from '../../services/tracking.service';

@Component({
  selector: 'app-coupon-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-fade-in-fast" (click)="closeModal.emit()">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-auto p-8 relative" (click)="$event.stopPropagation()">
        
        <!-- Close Button -->
        <button (click)="closeModal.emit()" class="absolute top-4 left-4 text-gray-400 hover:text-gray-800 transition-colors z-20">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>

        <!-- Badges -->
        <div class="absolute top-4 right-4 flex items-center gap-2 text-xs font-bold">
          <span class="bg-red-100 text-red-600 px-2 py-1 rounded-full flex items-center gap-1">
            🔥 لا تفوت
          </span>
          <span class="bg-green-100 text-green-700 px-2 py-1 rounded-full flex items-center gap-1">
            ✨ جديد
          </span>
        </div>

        <!-- Content -->
        <div class="text-center">
          <!-- Store Logo -->
          @if (store()) {
            <img [src]="store()?.logoUrl" [alt]="store()?.name" class="h-16 w-auto max-w-[150px] mx-auto mb-4 object-contain">
          }

          <!-- Title -->
          <h2 class="text-2xl font-bold text-gray-800 mb-6 leading-relaxed">{{ coupon().title }}</h2>
          
          <!-- Coupon Code Box -->
          @if (coupon().code) {
            <div class="relative w-full bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-4 mb-6 flex items-center justify-between">
              <!-- Reduced font size from text-3xl to text-xl md:text-2xl (~30% smaller) -->
              <span class="font-mono text-xl md:text-2xl font-black text-blue-600 tracking-widest">{{ coupon().code }}</span>
              <div class="relative">
                <button (click)="copyCodeOnly()" 
                        [class]="codeCopied() ? 'bg-green-100' : 'hover:bg-gray-200'"
                        class="p-2 rounded-lg transition-colors">
                  @if (!codeCopied()) {
                    <!-- Copy Icon -->
                    <svg class="w-7 h-7 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                  } @else {
                    <!-- Check Icon -->
                    <svg class="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                  }
                </button>
                @if(codeCopied()) {
                    <span class="absolute bottom-full right-0 mb-2 -mr-2 bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg animate-fade-in-fast">
                        تم النسخ!
                    </span>
                }
              </div>
            </div>
          } @else {
            <div class="bg-orange-50 border-orange-200 border rounded-lg p-4 mb-6 text-orange-800 font-bold">
              لا تحتاج إلى كود! سيتم تطبيق الخصم تلقائياً.
            </div>
          }

          <!-- Action Button -->
          <button (click)="copyAndShop()" 
                  [disabled]="isCopying()"
                  [class]="buttonText() === '✅ تم النسخ!' ? 'bg-green-500' : 'bg-blue-600 hover:bg-blue-700'"
                  class="w-full text-white font-bold py-4 px-6 rounded-xl shadow-lg shadow-blue-500/50 text-lg transition-all transform hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed">
            <span>{{ buttonText() }}</span>
          </button>

          @if(coupon().code) {
             <p class="text-xs text-gray-400 mt-4">سيتم نسخ الكود وفتح موقع المتجر في صفحة جديدة.</p>
          }

        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: contents; }
    .animate-fade-in-fast { animation: fadeIn 0.2s ease-out; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  `]
})
export class CouponModalComponent {
  coupon = input.required<Coupon>();
  closeModal = output<void>();

  dataService = inject(DataService);
  trackingService = inject(TrackingService); // Inject Tracking
  
  buttonText = signal('');
  isCopying = signal(false);
  codeCopied = signal(false);

  store = computed(() => {
    return this.dataService.stores().find(s => s.id === this.coupon().storeId);
  });

  constructor() {
    effect(() => {
      const initialText = this.coupon().code ? 'انسخ الكود وتسوق' : 'الذهاب إلى العرض';
      this.buttonText.set(initialText);
      this.isCopying.set(false);
      this.codeCopied.set(false);
      
      const id = this.coupon().id;
      untracked(() => {
         this.dataService.incrementView(id);
      });
    });
  }

  copyCodeOnly() {
    if (this.coupon().code && !this.codeCopied()) {
      navigator.clipboard.writeText(this.coupon().code!);
      this.codeCopied.set(true);
      setTimeout(() => this.codeCopied.set(false), 2000);
      
      // Track specific copy event (without outbound click)
      this.trackingService.trackEvent('CouponCopied', {
        coupon_id: this.coupon().id,
        code: this.coupon().code,
        store: this.store()?.name
      });
    }
  }

  copyAndShop() {
    if (this.isCopying()) return;
    this.isCopying.set(true);

    const couponData = {
        id: this.coupon().id,
        title: this.coupon().title,
        storeName: this.store()?.name,
        discountValue: this.coupon().discountValue,
        affiliateLink: this.coupon().affiliateLink
    };

    // 1. Copy code
    if (this.coupon().code) {
      navigator.clipboard.writeText(this.coupon().code!);
      this.buttonText.set('✅ تم النسخ!');
      this.codeCopied.set(true);
      
      // Track Conversion (Coupon Copy + Click)
      this.trackingService.trackConversion('coupon', couponData);

    } else {
      this.buttonText.set('جاري فتح العرض...');
      
      // Track Conversion (Deal Click)
      this.trackingService.trackConversion('deal', couponData);
    }

    // 2. Increment usage
    this.dataService.incrementUsage(this.coupon().id);

    // 3. Open link
    if (this.coupon().affiliateLink) {
      window.open(this.coupon().affiliateLink, '_blank');
    }

    // 4. Close modal
    setTimeout(() => {
      this.closeModal.emit();
    }, 1500);
  }
}