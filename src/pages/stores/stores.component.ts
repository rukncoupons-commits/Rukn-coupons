import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { SeoService } from '../../services/seo.service';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

@Component({
  selector: 'app-stores',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, HeaderComponent, FooterComponent, SidebarComponent],
  template: `
    <app-header></app-header>
    
    <main class="min-h-screen bg-gray-50 py-8">
      <div class="container mx-auto px-4">
        
        <!-- Breadcrumb -->
        <nav class="flex mb-6 text-sm text-gray-500">
           <a [routerLink]="['/', dataService.selectedCountryCode()]" class="hover:text-blue-600">الرئيسية</a>
           <span class="mx-2">/</span>
           <span class="text-gray-800 font-bold">كل المتاجر</span>
        </nav>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <!-- Main Content -->
          <div class="lg:col-span-8 xl:col-span-9">
            
            <div class="mb-8">
              <h1 class="text-3xl font-black text-gray-800 mb-2">جميع المتاجر والعلامات التجارية</h1>
              <p class="text-gray-500">تصفح مئات المتاجر واحصل على أكواد خصم حصرية في {{ dataService.currentCountry()?.name }}</p>
            </div>

            <!-- Enhanced Filter -->
            <div class="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-8">
               <div class="flex flex-col gap-4">
                 <!-- Top Row -->
                 <div class="flex flex-col md:flex-row gap-4 justify-between items-center">
                   <div class="relative w-full md:w-2/3">
                     <input type="text" 
                            [ngModel]="searchQuery()" 
                            (ngModelChange)="searchQuery.set($event)" 
                            placeholder="كل المتاجر (ابحث بالاسم...)" 
                            class="w-full bg-gray-50 border border-gray-200 rounded-lg py-2.5 px-4 pr-10 focus:ring-2 focus:ring-blue-500 outline-none text-sm font-bold text-gray-700 placeholder-gray-500">
                     <span class="absolute right-3 top-3 text-gray-400">🔍</span>
                   </div>

                   <button (click)="resetFilters()" class="text-sm text-blue-600 font-bold hover:bg-blue-50 px-4 py-2 rounded-lg transition-colors flex items-center gap-1 md:ml-auto">
                      <span>مسح التصفية</span>
                      @if (hasFilters()) { <span class="text-xs">✕</span> }
                   </button>
                 </div>

                 <!-- Categories Row -->
                 <div class="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                    <button (click)="selectedCategory.set('')"
                            [class]="selectedCategory() === '' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
                            class="px-4 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap transition-colors">
                      الكل
                    </button>
                    @for (cat of dataService.categories(); track cat.id) {
                       <button (click)="toggleCategory(cat.slug)"
                            [class]="selectedCategory() === cat.slug ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'"
                            class="px-4 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap transition-colors">
                          {{ cat.name }}
                       </button>
                    }
                 </div>
               </div>
            </div>

            <!-- Stores Grid -->
            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              @for (store of filteredStores(); track store.id) {
                @let couponCount = getCouponCount(store.id);
                <a [routerLink]="['/', dataService.selectedCountryCode(), store.slug]" 
                   class="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all group flex flex-col items-center text-center relative overflow-hidden">
                   
                   @if (store.category) {
                     <span class="absolute top-2 right-2 text-[10px] bg-gray-50 text-gray-400 px-1.5 py-0.5 rounded">{{ getCategoryName(store.category) }}</span>
                   }

                   <div class="w-20 h-20 rounded-full border border-gray-100 p-2 mb-3 bg-white flex items-center justify-center group-hover:scale-105 transition-transform">
                     <img [src]="store.logoUrl" [alt]="store.name" class="w-full h-full object-contain rounded-full">
                   </div>
                   <h3 class="font-bold text-gray-800 group-hover:text-blue-600 transition-colors mb-1">كود خصم {{ store.name }}</h3>
                   
                   @if (couponCount > 0) {
                     <span class="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium border border-green-200">{{ couponCount }} عرض فعال</span>
                   } @else {
                     <span class="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full border border-gray-200">لا توجد عروض</span>
                   }
                </a>
              }
              @if (filteredStores().length === 0) {
                 <div class="col-span-full py-16 text-center text-gray-400 bg-white rounded-xl border border-dashed border-gray-300">
                    <div class="text-4xl mb-2">🕵️</div>
                    <p>لا توجد متاجر تطابق خيارات التصفية الحالية.</p>
                 </div>
              }
            </div>
          </div>
          <!-- Sidebar -->
          <div class="lg:col-span-4 xl:col-span-3"><app-sidebar></app-sidebar></div>
        </div>
      </div>
    </main>
    <app-footer></app-footer>
  `
})
export class StoresComponent {
  dataService = inject(DataService);
  seoService = inject(SeoService);
  route: ActivatedRoute = inject(ActivatedRoute);

  searchQuery = signal('');
  selectedCategory = signal('');
  
  constructor() {
    this.route.params.subscribe(params => {
      const country = params['country'];
      if(country) this.dataService.setCountry(country);
    });

    this.route.queryParams.subscribe(params => {
      if (params['q']) this.searchQuery.set(params['q']);
    });

    effect(() => {
      const c = this.dataService.currentCountry();
      if (c) this.seoService.updateSeo(`جميع المتاجر في ${c.name} | ركن الكوبونات`, `قائمة كاملة بجميع المتاجر والعلامات التجارية المتوفرة في ${c.name}.`);
    });
  }

  filteredStores = computed(() => {
    let stores = this.dataService.currentCountryStores();
    const query = this.searchQuery().toLowerCase().trim();
    const cat = this.selectedCategory();
    if (query) stores = stores.filter(s => s.name.toLowerCase().includes(query));
    if (cat) stores = stores.filter(s => s.category === cat);
    return stores;
  });

  getCouponCount(storeId: string) {
    // Use currentCountryCoupons which is already filtered by country and rules/active status
    return this.dataService.currentCountryCoupons().filter(c => c.storeId === storeId).length;
  }
  
  getCategoryName(catSlug: string | undefined) {
    if (!catSlug) return '';
    const cat = this.dataService.categories().find(c => c.slug === catSlug);
    return cat ? cat.name : '';
  }

  toggleCategory(catId: string) {
    if (this.selectedCategory() === catId) this.selectedCategory.set('');
    else this.selectedCategory.set(catId);
  }

  resetFilters() {
    this.searchQuery.set('');
    this.selectedCategory.set('');
  }

  hasFilters() { return this.searchQuery() !== '' || this.selectedCategory() !== ''; }
}