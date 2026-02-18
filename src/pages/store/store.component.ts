import { Component, inject, computed, effect, signal, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DataService } from '../../services/data.service';
import { SeoService } from '../../services/seo.service';
import { TrackingService } from '../../services/tracking.service';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { CouponCardComponent } from '../../components/coupon-card/coupon-card.component';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

@Component({
  selector: 'app-store',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent, CouponCardComponent, SidebarComponent],
  template: `
    <app-header></app-header>
    
    <main class="min-h-screen bg-gray-50 py-8">
      <div class="container mx-auto px-4">
        
        <!-- Breadcrumb -->
        <nav class="flex mb-6 text-sm text-gray-500">
           <a [routerLink]="['/', dataService.selectedCountryCode()]" class="hover:text-blue-600">الرئيسية</a>
           <span class="mx-2">/</span>
           <a [routerLink]="['/', dataService.selectedCountryCode(), 'stores']" class="hover:text-blue-600">المتاجر</a>
           <span class="mx-2">/</span>
           <span class="text-gray-800 font-bold">{{ store()?.name }}</span>
        </nav>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <!-- Main Content (Right in RTL) -->
          <div class="lg:col-span-8 xl:col-span-9">
            
            <!-- Store Header Card -->
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8 flex flex-col md:flex-row items-center gap-6 text-center md:text-right">
              
              <!-- Logo -->
              <div class="w-28 h-28 shrink-0 bg-white border-2 border-gray-100 rounded-full flex items-center justify-center p-2">
                <img [src]="store()?.logoUrl" [alt]="store()?.name" class="w-full h-full object-contain rounded-full">
              </div>

              <!-- Info & Action -->
              <div class="flex-1">
                <h1 class="text-3xl font-black text-gray-800 mb-1">كود خصم {{ store()?.name }}</h1>
                <div class="flex items-center justify-center md:justify-start gap-1 text-yellow-400 mb-3">
                  <span>★★★★★</span>
                  <span class="text-gray-400 text-xs">(4.9/5)</span>
                </div>
                <p class="text-sm text-gray-500 leading-relaxed mb-4 max-w-xl mx-auto md:mx-0">{{ store()?.description }}</p>
                <div class="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4">
                    <a [href]="store()?.storeUrl || '#'" target="_blank" (click)="trackStoreOutbound()" class="bg-gray-800 hover:bg-gray-900 text-white font-bold py-3 px-8 rounded-lg transition-colors text-base whitespace-nowrap">
                        الذهاب للمتجر ↗
                    </a>
                    <div class="flex flex-col sm:flex-row gap-x-4 gap-y-2 text-xs text-gray-600">
                        <div class="flex items-center gap-1.5">
                            <span class="text-lg">🚚</span>
                            <span>{{ store()?.shippingInfo }}</span>
                        </div>
                        <div class="flex items-center gap-1.5">
                            <span class="text-lg">↩️</span>
                            <span>{{ store()?.returnPolicy }}</span>
                        </div>
                    </div>
                </div>
              </div>
            </div>

             <h2 class="text-xl font-bold mb-6 flex items-center gap-2">
               <span>أفضل كوبونات {{ store()?.name }} في {{ dataService.currentCountry()?.name }}</span>
               <span class="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">{{ storeCoupons().length }} عرض</span>
             </h2>

             <!-- Grid Layout for Coupons (Updated to 4 columns on XL) -->
             <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
               @for (coupon of storeCoupons(); track coupon.id) {
                 <app-coupon-card [coupon]="coupon"></app-coupon-card>
               }
             </div>
             
             @if (storeCoupons().length === 0) {
                 <div class="bg-white p-12 rounded-xl text-center border border-dashed border-gray-300 w-full">
                   <div class="text-5xl mb-4">😔</div>
                   <h3 class="text-lg font-bold text-gray-800 mb-2">عذراً، لا توجد كوبونات حالياً</h3>
                   <p class="text-gray-500">نحن نعمل على إضافة عروض جديدة لمتجر {{ store()?.name }} قريباً.</p>
                 </div>
               }
             
             <!-- SEO Content Box -->
             @if (sanitizedLongDescription()) {
                <div class="mt-12 bg-white rounded-xl p-8 border border-gray-100 shadow-sm">
                    <!-- Dynamically rendered detailed content -->
                    <div class="prose prose-lg max-w-none text-gray-600 store-content" [innerHTML]="sanitizedLongDescription()">
                    </div>
                </div>
             }
          </div>

          <!-- Sidebar (Left in RTL) -->
          <aside class="lg:col-span-4 xl:col-span-3">
             <!-- Generic Sidebar -->
             <app-sidebar></app-sidebar>
          </aside>

        </div>
      </div>
    </main>
    <app-footer></app-footer>
  `,
  styles: [`
    .store-content h2 { font-size: 1.5rem; font-weight: 700; margin-bottom: 1rem; color: #1f2937; }
    .store-content h3 { font-size: 1.25rem; font-weight: 700; margin-top: 1.5rem; margin-bottom: 0.75rem; color: #374151; }
    .store-content h4 { font-weight: 700; margin-bottom: 0.25rem; color: #4b5563; }
    .store-content p { margin-bottom: 1rem; line-height: 1.7; }
    .store-content ul { list-style-type: disc; list-style-position: inside; margin-bottom: 1.5rem; padding-right: 1rem; }
    .store-content ol { list-style-position: inside; margin-bottom: 1.5rem; padding-right: 1rem; }
    .store-content li { margin-bottom: 0.5rem; }
    .store-content strong { font-weight: 700; color: #111827; }
  `]
})
export class StoreComponent {
  dataService = inject(DataService);
  seoService = inject(SeoService);
  trackingService = inject(TrackingService);
  route: ActivatedRoute = inject(ActivatedRoute);
  sanitizer: DomSanitizer = inject(DomSanitizer);

  storeSlug = signal('');
  
  constructor() {
    this.route.params.subscribe(params => {
      this.storeSlug.set(params['storeSlug']);
      const country = params['country'];
      if(country) this.dataService.setCountry(country);
    });

    effect(() => {
      const s = this.store();
      const c = this.dataService.currentCountry();
      const coupons = this.storeCoupons();

      if (s && c) {
        // 1. Update Meta Tags
        let seoConfig = s.seo;
        if (s.countrySeo && s.countrySeo[c.code]) {
            seoConfig = s.countrySeo[c.code];
        }

        this.seoService.updateSeo(
          `كود خصم ${s.name} ${c.name} فعال 2026 | ركن الكوبونات`, 
          `أحدث كوبونات وعروض ${s.name} في ${c.name}. ${s.description}`,
          seoConfig,
          s.logoUrl
        );

        // 2. Generate Schema Markup (Single JSON-LD with @graph)
        const storeSchema = this.seoService.generateStoreSchema(s, c);
        
        // Generate offer schemas for top 3 active coupons, respecting rule suppression
        const offerSchemas = coupons
          .filter(coupon => !coupon._ruleOverrides?.suppressSchema)
          .slice(0, 3)
          .map(coupon => this.seoService.generateOfferSchema(coupon, s, c));

        const graphSchema = {
          "@context": "https://schema.org",
          "@graph": [
            storeSchema,
            ...offerSchemas
          ]
        };

        this.seoService.setJsonLd(graphSchema);

        // 3. Tracking
        setTimeout(() => {
            this.trackingService.trackEvent('ViewContent', {
                content_id: s.id,
                content_name: s.name,
                content_type: 'store',
                category: s.category
            });
        }, 500);
      }
    });
  }

  store = computed(() => this.dataService.getStoreBySlug(this.storeSlug())());
  
  sanitizedLongDescription = computed((): SafeHtml | string => {
    const s = this.store();
    const c = this.dataService.currentCountry();
    if (!s) return '';

    let description = '';
    if (c && s.longDescriptions && s.longDescriptions[c.code]) {
      description = s.longDescriptions[c.code];
    } else {
      description = s.longDescription;
    }

    if (description) {
      return this.sanitizer.bypassSecurityTrustHtml(description);
    }
    return '';
  });

  storeCoupons = computed(() => {
    const s = this.store();
    const c = this.dataService.currentCountry();
    if (!s || !c) return [];
    
    // Use the central getter which now includes Rule Evaluation
    return this.dataService.getCouponsForStore(s.id, c.code)();
  });

  trackStoreOutbound() {
    const s = this.store();
    if (s) {
        this.trackingService.trackEvent('OutboundClick', {
            type: 'store_header',
            store_name: s.name,
            destination: s.storeUrl
        });
    }
  }
}