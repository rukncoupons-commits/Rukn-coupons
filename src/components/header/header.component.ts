import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { TrackingService } from '../../services/tracking.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <!-- MAIN HEADER -->
    <header class="bg-white shadow-sm sticky top-0 z-50">
      <div class="container mx-auto px-4 h-24 flex items-center justify-between gap-4">
        <!-- Logo -->
        <a [routerLink]="['/', dataService.selectedCountryCode() || '']" class="flex items-center gap-2 shrink-0">
          <div class="bg-blue-600 text-white p-1.5 rounded-lg font-bold text-xl">ركن</div>
          <span class="text-lg md:text-xl font-bold text-gray-800">الكوبونات</span>
        </a>

        <!-- Search -->
        <div class="hidden md:flex flex-1 mx-8 max-w-xl">
          <div class="relative w-full">
            <input type="text" 
                   [ngModel]="searchQuery()" 
                   (ngModelChange)="searchQuery.set($event)"
                   (keyup.enter)="onSearch()"
                   placeholder="ابحث عن متجر أو ماركة... (مثل نون، أمازون)" 
                  class="w-full bg-gray-50 border-2 border-transparent rounded-full py-3 px-5 pr-12 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white outline-none text-sm transition-all">
            <button (click)="onSearch()" class="absolute right-4 top-3.5 text-gray-400 hover:text-blue-600 transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            </button>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-3">
          
          <!-- Country Switcher -->
          <div class="relative group">
            <button class="flex items-center gap-2 bg-white hover:bg-gray-100 py-2 px-4 rounded-full border-2 border-gray-200 transition-colors h-12">
              @if (dataService.currentCountry()) {
                <img [src]="'https://cdnjs.cloudflare.com/ajax/libs/flag-icons/7.2.3/flags/1x1/' + dataService.currentCountry()?.code + '.svg'" class="w-6 h-6 object-cover rounded-full shadow-sm border border-gray-100">
                <span class="text-sm font-bold hidden sm:block">{{ dataService.currentCountry()?.name }}</span>
              } @else {
                <span class="font-bold text-sm">اختر الدولة</span>
              }
              <svg class="w-4 h-4 text-gray-500 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            
            <!-- Dropdown -->
            <div class="absolute top-full left-0 w-48 pt-2 hidden group-hover:block animate-fade-in z-50">
              <div class="bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">
                @for (country of dataService.countries(); track country.code) {
                  <button (click)="switchCountry(country.code)" class="w-full text-right px-4 py-3 hover:bg-blue-50 flex items-center gap-3 transition-colors border-b border-gray-50 last:border-0">
                    <img [src]="'https://cdnjs.cloudflare.com/ajax/libs/flag-icons/7.2.3/flags/1x1/' + country.code + '.svg'" class="w-5 h-5 object-cover rounded-full shadow-sm border border-gray-100">
                    <span class="text-gray-700 font-medium">{{ country.name }}</span>
                  </button>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .animate-fade-in { animation: fadeIn 0.2s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class HeaderComponent {
  dataService = inject(DataService);
  trackingService = inject(TrackingService);
  router: Router = inject(Router);
  searchQuery = signal('');

  switchCountry(code: string) {
    this.dataService.setCountry(code);
    
    // Parse current URL to preserve path and query params
    const currentUrlTree = this.router.parseUrl(this.router.url);
    const primaryGroup = currentUrlTree.root.children['primary'];

    if (primaryGroup && primaryGroup.segments.length > 0) {
      // Get path segments as strings
      const pathSegments = primaryGroup.segments.map(s => s.path);
      
      // Replace the first segment (country code) with the new code
      pathSegments[0] = code;

      // Navigate to the new path preserving query params
      this.router.navigate(pathSegments, { 
        queryParams: currentUrlTree.queryParams,
        fragment: currentUrlTree.fragment || undefined
      });
    } else {
      // Fallback for landing page or empty path -> Go to home of new country
      this.router.navigate(['/', code]);
    }
  }

  onSearch() {
    const query = this.searchQuery().trim().toLowerCase();
    if (query) {
      const countryCode = this.dataService.selectedCountryCode() || 'sa';
      
      // Track Search
      this.trackingService.trackEvent('Search', {
        search_term: query,
        country: countryCode
      });

      // Logic:
      // 1. Check if the query mentions ANY known store name (Arabic Name or Slug).
      //    e.g. "noon code" contains "noon" -> match. "كود خصم نون" contains "نون" -> match.
      const stores = this.dataService.stores();
      const matchedStore = stores.find(store => 
        query.includes(store.name.toLowerCase()) || 
        query.includes(store.slug.toLowerCase())
      );

      if (matchedStore) {
         // If a store is mentioned, go to Stores page.
         // The Stores page logic will filter and show ONLY that store (because it matches the query).
         this.router.navigate(['/', countryCode, 'stores'], { queryParams: { q: query } });
      } else {
         // If no store is mentioned, go to Coupons page to search generally.
         this.router.navigate(['/', countryCode, 'coupons'], { queryParams: { q: query } });
      }
      
      this.searchQuery.set(''); // Clear search bar
    }
  }
}