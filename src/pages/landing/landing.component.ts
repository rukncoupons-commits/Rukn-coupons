import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from '../../services/data.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-600 to-indigo-800 flex items-center justify-center p-4">
      <div class="bg-white w-full max-w-2xl rounded-2xl shadow-2xl p-8 md:p-12 text-center">
        <div class="mb-8">
           <div class="inline-block bg-blue-50 p-3 rounded-2xl mb-4">
             <span class="text-4xl">🌍</span>
           </div>
           <h1 class="text-3xl md:text-4xl font-black text-gray-800 mb-3">مرحباً بك في <span class="text-blue-600">ركن الكوبونات</span></h1>
           <p class="text-gray-500 text-lg">
             @if(detecting()) {
               جاري تحديد موقعك تلقائياً...
             } @else {
               اختر دولتك للبدء في توفير المال اليوم
             }
           </p>
        </div>

        @if(detecting()) {
           <div class="flex justify-center py-8">
              <div class="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
           </div>
        } @else {
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
            @for (country of dataService.countries(); track country.code) {
              <button (click)="selectCountry(country.code)" 
                      class="group relative overflow-hidden bg-white border border-gray-200 hover:border-blue-500 hover:shadow-xl rounded-xl p-6 transition-all duration-300 transform hover:-translate-y-1">
                
                <!-- Flag Image Container -->
                <div class="w-24 h-24 mx-auto mb-4 transform group-hover:scale-110 transition-transform duration-300 rounded-full shadow-md overflow-hidden bg-gray-50 border border-gray-100">
                  <img [src]="'https://cdnjs.cloudflare.com/ajax/libs/flag-icons/7.2.3/flags/1x1/' + country.code + '.svg'" 
                       [alt]="country.name" 
                       class="w-full h-full object-cover">
                </div>

                <h2 class="text-xl font-bold text-gray-800 group-hover:text-blue-600">{{ country.name }}</h2>
                <span class="text-sm text-gray-400 mt-2 block opacity-0 group-hover:opacity-100 transition-opacity">دخول الموقع &larr;</span>
                <div class="absolute inset-0 bg-blue-50 opacity-0 group-hover:opacity-10 transition-opacity"></div>
              </button>
            }
          </div>

          <p class="mt-10 text-gray-400 text-sm">
            يمكنك تغيير الدولة لاحقاً من القائمة العلوية
          </p>
        }
      </div>
    </div>
  `,
  styles: [`
    .animate-fade-in { animation: fadeIn 0.5s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class LandingComponent implements OnInit {
  dataService = inject(DataService);
  router: Router = inject(Router);
  detecting = signal(true);

  ngOnInit() {
     this.runDetectionLogic();
  }

  async runDetectionLogic() {
     // 1. Check LocalStorage immediately (Sync)
     const saved = localStorage.getItem('user_country');
     if (saved) {
        this.dataService.setCountry(saved);
        this.router.navigate(['/', saved]);
        return;
     }

     // 2. Run Async Detection
     const code = await this.dataService.detectUserCountry();
     this.detecting.set(false);

     if (code) {
        this.dataService.setCountry(code);
        this.router.navigate(['/', code]);
     }
  }

  selectCountry(code: string) {
    this.dataService.setCountry(code);
    this.router.navigate(['/', code]);
  }
}