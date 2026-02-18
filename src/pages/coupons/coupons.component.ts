import { Component, inject, computed, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { SeoService } from '../../services/seo.service';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { CouponCardComponent } from '../../components/coupon-card/coupon-card.component';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

@Component({
  selector: 'app-coupons',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent, CouponCardComponent, SidebarComponent, FormsModule],
  template: `
    <app-header></app-header>
    
    <main class="min-h-screen bg-gray-50 py-8">
      <div class="container mx-auto px-4">
        
        <!-- Breadcrumb -->
        <nav class="flex mb-6 text-sm text-gray-500">
           <a [routerLink]="['/', dataService.selectedCountryCode()]" class="hover:text-blue-600">الرئيسية</a>
           <span class="mx-2">/</span>
           <span class="text-gray-800 font-bold">جميع الكوبونات</span>
        </nav>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <!-- Main Content Area -->
          <div class="lg:col-span-8 xl:col-span-9">
            
            <div class="mb-6">
              <h1 class="text-2xl font-bold text-gray-800 mb-2">جميع الكوبونات والعروض</h1>
            </div>

            <!-- Top Filters Row -->
            <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6">
               <div class="flex flex-col gap-4">
                 <!-- Search/Store Select -->
                 <div class="flex flex-col md:flex-row gap-4">
                   <div class="w-full md:w-1/2">
                      <select [ngModel]="selectedStoreIds()[0] || ''" (ngModelChange)="setSingleStore($event)" class="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-4 focus:ring-2 focus:ring-blue-500 outline-none text-sm">
                        <option value="">كل المتاجر</option>
                        @for (store of dataService.currentCountryStores(); track store.id) {
                          <option [value]="store.id">{{ store.name }}</option>
                        }
                      </select>
                   </div>
                   <div class="w-full md:w-1/2 flex items-center gap-2">
                      <button (click)="resetFilters()" class="text-sm text-blue-600 font-bold hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors ml-auto">
                        مسح التصفية
                      </button>
                   </div>
                 </div>

                 <!-- Categories Row -->
                 <div class="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                    <button (click)="selectedCategoryIds.set([])"
                            [class]="selectedCategoryIds().length === 0 ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
                            class="px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap transition-colors">
                      الكل
                    </button>
                    @for (cat of dataService.categories(); track cat.id) {
                       <button (click)="toggleCategory(cat.slug)"
                            [class]="isCategorySelected(cat.slug) ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
                            class="px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap transition-colors flex items-center gap-1">
                          <span>{{ cat.icon }}</span>
                          {{ cat.name }}
                          <span *ngIf="isCategorySelected(cat.slug)" class="text-[10px]">✕</span>
                       </button>
                    }
                 </div>
               </div>
            </div>

             <!-- Grid Layout for Coupons (Updated to 4 columns on XL) -->
             <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
               @for (coupon of filteredCoupons(); track coupon.id) {
                 <app-coupon-card [coupon]="coupon"></app-coupon-card>
               }
             </div>
             
             @if (filteredCoupons().length === 0) {
               <div class="bg-white p-12 rounded-xl text-center border border-dashed border-gray-300 w-full">
                 <div class="text-5xl mb-4">🔍</div>
                 <h3 class="text-lg font-bold text-gray-800 mb-2">لا توجد نتائج</h3>
                 <p class="text-gray-500">جرب تغيير خيارات التصفية للعثور على عروض أكثر.</p>
               </div>
             }
          </div>

          <!-- Sidebar -->
          <div class="lg:col-span-4 xl:col-span-3">
             <app-sidebar></app-sidebar>
          </div>

        </div>
      </div>
    </main>
    <app-footer></app-footer>
  `
})
export class CouponsComponent {
  dataService = inject(DataService);
  seoService = inject(SeoService);
  route: ActivatedRoute = inject(ActivatedRoute);

  // Filter Signals
  selectedStoreIds = signal<string[]>([]);
  selectedCategoryIds = signal<string[]>([]);

  constructor() {
    this.route.params.subscribe(params => {
      const country = params['country'];
      if(country) this.dataService.setCountry(country);
    });

    effect(() => {
      const c = this.dataService.currentCountry();
      if (c) {
        this.seoService.updateSeo(
          `جميع كوبونات وعروض ${c.name} | ركن الكوبونات`, 
          `تصفح أحدث الكوبونات والخصومات لجميع المتاجر في ${c.name}. عروض حصرية ومتجددة يومياً.`
        );
      }
    });
  }

  filteredCoupons = computed(() => {
    let coupons = this.dataService.currentCountryCoupons();
    
    const storeIds = this.selectedStoreIds();
    const catIds = this.selectedCategoryIds();

    if (storeIds.length > 0) {
      coupons = coupons.filter(c => storeIds.includes(c.storeId));
    }

    if (catIds.length > 0) {
      // Check if coupon has ANY of the selected categories
      coupons = coupons.filter(c => {
          if (!c.categories || c.categories.length === 0) return false;
          return c.categories.some(cat => catIds.includes(cat));
      });
    }

    return coupons;
  });

  setSingleStore(storeId: string) {
    this.selectedStoreIds.set(storeId ? [storeId] : []);
  }

  isCategorySelected(id: string) {
    return this.selectedCategoryIds().includes(id);
  }

  toggleCategory(id: string) {
    this.selectedCategoryIds.update(ids => ids.includes(id) ? [] : [id]);
  }

  resetFilters() {
    this.selectedStoreIds.set([]);
    this.selectedCategoryIds.set([]);
  }
}