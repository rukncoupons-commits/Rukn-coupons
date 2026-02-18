import { Component, inject, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DataService } from '../../services/data.service';
import { SeoService } from '../../services/seo.service';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent, ReactiveFormsModule, SidebarComponent],
  template: `
    <app-header></app-header>
    <main class="min-h-screen bg-gray-50 py-12">
      <div class="container mx-auto px-4">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <!-- Main Content -->
          <div class="lg:col-span-8 xl:col-span-9">
            <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
              
              <div class="max-w-3xl mx-auto">
                <div class="text-center mb-10">
                  <div class="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 rotate-3">📬</div>
                  <h1 class="text-3xl md:text-4xl font-black text-gray-800 mb-3">تواصل معنا</h1>
                  <p class="text-gray-500 text-lg">نحن هنا لمساعدتك! سواء كان لديك استفسار، اقتراح، أو واجهت مشكلة، لا تتردد في مراسلتنا.</p>
                </div>

                @if (formStatus() === 'success') {
                  <div class="bg-green-50 border border-green-200 text-green-800 p-8 rounded-2xl text-center animate-fade-in shadow-sm">
                    <div class="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">🎉</div>
                    <h3 class="font-bold text-2xl mb-2">شكراً لك!</h3>
                    <p class="text-lg opacity-90">تم استلام رسالتك بنجاح. سيقوم فريقنا بمراجعتها والرد عليك في أقرب وقت ممكن.</p>
                    <button (click)="formStatus.set('idle'); contactForm.reset()" class="mt-6 text-green-700 font-bold hover:underline">إرسال رسالة أخرى</button>
                  </div>
                } @else {
                  <form [formGroup]="contactForm" (ngSubmit)="submitForm()" class="space-y-6">
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <!-- Name -->
                      <div class="relative group">
                        <label for="name" class="block text-sm font-bold text-gray-700 mb-2">الاسم الكامل</label>
                        <div class="relative">
                          <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                          </div>
                          <input type="text" id="name" formControlName="name" class="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl py-3 pr-10 pl-4 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder-gray-400" placeholder="اكتب اسمك هنا">
                        </div>
                      </div>

                      <!-- Email -->
                      <div class="relative group">
                        <label for="email" class="block text-sm font-bold text-gray-700 mb-2">البريد الإلكتروني</label>
                        <div class="relative">
                           <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                           </div>
                          <input type="email" id="email" formControlName="email" class="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl py-3 pr-10 pl-4 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder-gray-400" placeholder="name@example.com">
                        </div>
                      </div>
                    </div>

                    <!-- Subject -->
                    <div class="relative group">
                      <label for="subject" class="block text-sm font-bold text-gray-700 mb-2">موضوع الرسالة</label>
                      <div class="relative">
                         <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400 group-focus-within:text-blue-500 transition-colors">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path></svg>
                         </div>
                        <input type="text" id="subject" formControlName="subject" class="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl py-3 pr-10 pl-4 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder-gray-400" placeholder="مثال: استفسار بخصوص كوبون">
                      </div>
                    </div>

                    <!-- Message -->
                    <div class="relative group">
                      <label for="message" class="block text-sm font-bold text-gray-700 mb-2">نص الرسالة</label>
                      <div class="relative">
                        <textarea id="message" formControlName="message" rows="6" class="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-xl py-3 px-4 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder-gray-400" placeholder="اكتب تفاصيل رسالتك هنا..."></textarea>
                      </div>
                    </div>

                    <div class="text-center pt-4">
                      <button type="submit" [disabled]="contactForm.invalid || formStatus() === 'submitting'"
                              class="w-full md:w-auto bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-4 px-12 rounded-xl shadow-lg shadow-blue-500/30 transition-all transform hover:-translate-y-1 hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none flex items-center justify-center gap-2 mx-auto">
                        @if (formStatus() === 'submitting') {
                          <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span>جاري الإرسال...</span>
                        } @else {
                          <span>إرسال الرسالة</span>
                          <svg class="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                        }
                      </button>
                    </div>
                  </form>
                }
              </div>
              
            </div>
          </div>

          <!-- Sidebar -->
          <div class="lg:col-span-4 xl:col-span-3">
             <app-sidebar></app-sidebar>
          </div>

        </div>
      </div>
    </main>
    <app-footer></app-footer>
  `,
   styles: [`
    .animate-fade-in { animation: fadeIn 0.5s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class ContactComponent {
  dataService = inject(DataService);
  seoService = inject(SeoService);
  route: ActivatedRoute = inject(ActivatedRoute);
  private fb: FormBuilder = inject(FormBuilder);

  formStatus = signal<'idle' | 'submitting' | 'success' | 'error'>('idle');

  contactForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', Validators.required],
    message: ['', Validators.required]
  });

  constructor() {
    this.route.params.subscribe(params => {
      const countryCode = params['country'];
      if (countryCode) {
        this.dataService.setCountry(countryCode);
      }
    });

    effect(() => {
      const country = this.dataService.currentCountry();
      if (country) {
        this.seoService.updateSeo(
          `اتصل بنا | موقع ركن الكوبونات لـ ${country.name}`,
          'تواصل مع فريق موقع ركن الكوبونات. نستقبل استفساراتكم واقتراحاتكم لتحسين خدماتنا.'
        );
      }
    });
  }

  submitForm() {
    if (this.contactForm.valid) {
      this.formStatus.set('submitting');
      console.log('Form Submitted:', this.contactForm.value);
      // Simulate API call
      setTimeout(() => {
        this.formStatus.set('success');
      }, 1500);
    }
  }
}