import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DataService } from '../../services/data.service';
import { SeoService } from '../../services/seo.service';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { CouponCardComponent } from '../../components/coupon-card/coupon-card.component';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent, CouponCardComponent, SidebarComponent],
  template: `
    <app-header></app-header>
    
    <main class="min-h-screen pb-12 overflow-x-hidden bg-gray-50">
      
      <div class="container mx-auto py-6 space-y-10">
        
        <!-- 1. SLIDER (Full Width) -->
        <section class="w-full relative h-[160px] md:h-[240px] lg:h-[280px] rounded-2xl overflow-hidden shadow-lg group bg-gray-200">
           @if (slides().length > 0) {
             @for (slide of slides(); track slide.id; let i = $index) {
               <a [attr.href]="slide.linkUrl || null" 
                  [attr.target]="slide.linkUrl ? '_blank' : null"
                  class="absolute inset-0 transition-opacity duration-700 ease-in-out block text-left"
                  [class.opacity-0]="currentSlide() !== i"
                  [class.opacity-100]="currentSlide() === i"
                  [class.z-10]="currentSlide() === i"
                  [class.z-0]="currentSlide() !== i"
                  [class.cursor-default]="!slide.linkUrl"
                  [class.cursor-pointer]="slide.linkUrl">
                 <!-- Background Image -->
                 <img [src]="slide.image" class="w-full h-full object-cover" [alt]="slide.title || 'Slide Image'">
                 
                 <!-- Text Overlay - Adjusted Position for Mobile -->
                 <!-- Changed justify-center to justify-end, added pb-8 to clear dots, p-4 for mobile -->
                 <div class="absolute inset-0 flex flex-col justify-end items-start p-5 pb-8 md:p-10 md:justify-center text-white">
                    @if (slide.title) {
                        <span class="bg-red-600 text-white text-[10px] md:text-xs font-bold px-2 py-0.5 rounded-full mb-2 shadow-sm animate-pulse">
                          🔥 عروض حصرية
                        </span>
                        <h2 class="text-xl md:text-3xl font-black mb-2 leading-tight max-w-lg drop-shadow-lg">{{ slide.title }}</h2>
                    }
                    
                    @if (slide.description) {
                        <p class="text-xs md:text-base text-gray-200 mb-4 max-w-md drop-shadow-md line-clamp-2">{{ slide.description }}</p>
                    }
                    
                    <span class="bg-white hover:bg-gray-100 text-gray-900 font-bold py-1 px-3 md:py-1.5 md:px-5 rounded md:rounded-lg text-[10px] md:text-sm transition-all transform hover:scale-105 shadow-lg inline-block whitespace-nowrap">احصل على الخصم</span>
                 </div>
               </a>
             }
             <!-- Dots Indicator -->
             <div class="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
               @for (slide of slides(); track slide.id; let i = $index) {
                 <button (click)="setSlide(i)" 
                         class="h-1.5 rounded-full transition-all shadow-sm"
                         [class.bg-white]="currentSlide() === i"
                         [class.w-6]="currentSlide() === i"
                         [class.w-1.5]="currentSlide() !== i"
                         [class.bg-white/50]="currentSlide() !== i">
                 </button>
               }
             </div>
           } @else {
              <div class="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100 animate-pulse">جاري تحميل العروض...</div>
           }
        </section>

        <!-- 2. POPULAR STORES (Full Width) -->
        <section class="animate-fade-in-up">
          <div class="flex justify-between items-center mb-5 px-1">
            <h3 class="text-lg font-black text-gray-800 flex items-center gap-2"><span>🛍️</span> المتاجر الشائعة</h3>
            <a [routerLink]="['/', dataService.selectedCountryCode(), 'stores']" class="text-xs font-bold text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors">عرض الكل</a>
          </div>
          
          <div class="flex overflow-x-auto gap-5 pb-4 px-1 scrollbar-hide snap-x pt-2">
             @for (store of featuredStores(); track store.id) {
               <a [routerLink]="['/', dataService.selectedCountryCode(), store.slug]" 
                  class="flex flex-col items-center gap-2 min-w-[72px] snap-start group cursor-pointer">
                 <div class="w-[72px] h-[72px] md:w-20 md:h-20 rounded-full border-2 border-white p-1 bg-white shadow-md group-hover:border-blue-500 group-hover:shadow-lg group-hover:-translate-y-1 transition-all duration-300 flex items-center justify-center overflow-hidden relative">
                   <img [src]="store.logoUrl" [alt]="store.name" class="w-full h-full object-contain rounded-full">
                 </div>
                 <span class="text-[11px] md:text-xs font-bold text-gray-700 group-hover:text-blue-600 truncate max-w-[80px] text-center transition-colors">{{ store.name }}</span>
               </a>
             }
          </div>
        </section>

        <!-- 3. CATEGORIES (Full Width) -->
        <section class="animate-fade-in-up delay-100">
          <div class="flex justify-between items-center mb-5 px-1">
            <h3 class="text-lg font-black text-gray-800 flex items-center gap-2"><span>🏷️</span> التصنيفات</h3>
          </div>
          
          <div class="flex overflow-x-auto gap-4 pb-2 px-1 scrollbar-hide snap-x">
             <button (click)="filterByCategory('')" class="flex flex-col items-center gap-2 min-w-[64px] snap-start group">
                <div [class.bg-blue-600]="selectedCategory() === ''" [class.text-white]="selectedCategory() === ''" 
                     [class.bg-blue-50]="selectedCategory() !== ''" [class.text-blue-600]="selectedCategory() !== ''"
                     class="w-16 h-16 rounded-full flex items-center justify-center text-2xl shadow-sm border-2 border-transparent group-hover:scale-105 transition-all">
                  ♾️
                </div>
                <span class="text-[11px] font-bold text-gray-700">الكل</span>
             </button>
             @for (cat of dataService.categories(); track cat.id) {
               <button (click)="filterByCategory(cat.slug)" class="flex flex-col items-center gap-2 min-w-[64px] snap-start group">
                 <div [class.border-blue-500]="selectedCategory() === cat.slug" [class.bg-blue-50]="selectedCategory() === cat.slug"
                      class="w-16 h-16 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center text-2xl shadow-sm group-hover:border-blue-400 group-hover:shadow-md transition-all">
                   {{ cat.icon }}
                 </div>
                 <span [class.text-blue-600]="selectedCategory() === cat.slug" class="text-[11px] font-bold text-gray-700 group-hover:text-blue-600 truncate max-w-[80px] text-center transition-colors">{{ cat.name }}</span>
               </button>
             }
          </div>
        </section>

        <!-- 4. MAIN CONTENT SPLIT (Coupons + Sidebar) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-gray-200">
          
          <!-- LATEST COUPONS GRID (Main Content - 8/12 or 9/12) -->
          <div class="lg:col-span-8 xl:col-span-9 animate-fade-in-up delay-200">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-xl font-black text-gray-800 flex items-center gap-2">
                 <span>🔥</span> أحدث الكوبونات
                 @if(selectedCategory()) {
                    <span class="text-sm font-normal text-gray-500">({{ getCategoryName(selectedCategory()) }})</span>
                 }
              </h3>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
              @for (coupon of filteredCoupons(); track coupon.id) {
                <app-coupon-card [coupon]="coupon"></app-coupon-card>
              }
            </div>

            @if (filteredCoupons().length === 0) {
               <div class="bg-white p-12 rounded-xl text-center border border-dashed border-gray-300 w-full mt-4">
                 <div class="text-5xl mb-4">😔</div>
                 <h3 class="text-lg font-bold text-gray-800 mb-2">عذراً، لا توجد كوبونات في هذا التصنيف</h3>
                 <p class="text-gray-500">جرب اختيار تصنيف آخر أو تصفح المتاجر.</p>
                 <button (click)="filterByCategory('')" class="mt-4 text-blue-600 font-bold hover:underline">عرض الكل</button>
               </div>
            }
            
            <div class="mt-10 text-center">
              <a [routerLink]="['/', dataService.selectedCountryCode(), 'coupons']" class="inline-flex items-center gap-2 bg-white border border-gray-200 hover:border-blue-500 text-gray-700 hover:text-blue-600 font-bold py-3 px-8 rounded-xl shadow-sm hover:shadow-md transition-all">
                 عرض جميع الكوبونات
                 <span>&larr;</span>
              </a>
            </div>
          </div>

          <!-- SIDEBAR (Left in RTL - 4/12 or 3/12) -->
          <aside class="lg:col-span-4 xl:col-span-3 space-y-8">
            <app-sidebar></app-sidebar>
          </aside>

        </div>
      </div>
    </main>
    <app-footer></app-footer>
  `,
  styles: [`
    .animate-fade-in-up { animation: fadeInUp 0.5s ease-out forwards; opacity: 0; transform: translateY(10px); }
    .delay-100 { animation-delay: 0.1s; }
    .delay-200 { animation-delay: 0.2s; }
    @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
    .scrollbar-hide::-webkit-scrollbar { display: none; }
    .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
  `]
})
export class HomeComponent {
  dataService = inject(DataService);
  seoService = inject(SeoService);
  route: ActivatedRoute = inject(ActivatedRoute);

  currentSlide = signal(0);
  selectedCategory = signal('');
  
  constructor() {
    this.route.params.subscribe(params => {
       const country = params['country'];
       if (country) {
          this.dataService.setCountry(country);
       }
    });

    setInterval(() => {
       const len = this.slides().length;
       if (len > 0) {
         this.currentSlide.update(i => (i + 1) % len);
       }
    }, 5000);

    effect(() => {
      const c = this.dataService.currentCountry();
      if (c) {
         this.seoService.updateSeo(
            `كوبونات خصم ${c.name} - أحدث أكواد الخصم والعروض 2026`,
            `أفضل موقع للحصول على كود خصم نون، أمازون، شي إن، نمشي، والمزيد في ${c.name}. كوبونات حصرية ومحدثة يومياً لتوفير المال.`,
            c.seo
         );
         
         // Inject WebSite Schema with @graph
         const websiteSchema = this.seoService.generateWebsiteSchema();
         this.seoService.setJsonLd({
            "@context": "https://schema.org",
            "@graph": [ websiteSchema ]
         });
      }
    });
  }

  slides = computed(() => {
     const code = this.dataService.selectedCountryCode();
     return this.dataService.slides().filter(s => {
        const codes = s.countryCodes || (s.countryCode ? [s.countryCode] : []);
        return codes.length === 0 || (code && codes.includes(code));
     });
  });

  featuredStores = computed(() => {
     return this.dataService.currentCountryStores().slice(0, 10);
  });

  filteredCoupons = computed(() => {
     let coupons = this.dataService.currentCountryCoupons();
     const cat = this.selectedCategory();
     
     if (cat) {
        coupons = coupons.filter(c => c.categories && c.categories.includes(cat));
     }
     
     return coupons.sort((a, b) => {
        if (a.isExclusive && !b.isExclusive) return -1;
        if (!a.isExclusive && b.isExclusive) return 1;
        return 0; 
     });
  });

  setSlide(index: number) {
    this.currentSlide.set(index);
  }

  filterByCategory(slug: string) {
    this.selectedCategory.set(slug);
  }

  getCategoryName(slug: string) {
    return this.dataService.categories().find(c => c.slug === slug)?.name || slug;
  }
}