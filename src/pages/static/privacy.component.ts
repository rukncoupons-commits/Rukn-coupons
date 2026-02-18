import { Component, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DataService } from '../../services/data.service';
import { SeoService } from '../../services/seo.service';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

@Component({
  selector: 'app-privacy',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent, SidebarComponent],
  template: `
    <app-header></app-header>
    <main class="min-h-screen bg-white py-12">
      <div class="container mx-auto px-4">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">

          <!-- Main Content -->
          <div class="lg:col-span-8 xl:col-span-9">
             <div class="bg-white">
                
                <div class="border-b border-gray-100 pb-6 mb-8">
                  <h1 class="text-3xl md:text-4xl font-black text-gray-900 mb-3">سياسة الخصوصية</h1>
                  <p class="text-sm text-gray-400 font-mono">آخر تحديث: 25 يوليو 2026</p>
                </div>

                <div class="text-lg text-gray-600 leading-relaxed space-y-8">
                  <p>
                    نحن في موقع <span class="font-bold text-gray-800">"ركن الكوبونات"</span> ("الموقع"، "نحن"، "لدينا") نحترم خصوصيتك ونلتزم بحمايتها. توضح سياسة الخصوصية هذه كيفية جمعنا واستخدامنا وحمايتنا للمعلومات التي تقدمها عند استخدامك لموقعنا.
                  </p>

                  <section class="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                    <h2 class="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <span class="text-2xl">📋</span> المعلومات التي نجمعها
                    </h2>
                    <p class="mb-4 text-sm">قد نجمع معلومات التعريف الشخصية وغير الشخصية منك بعدة طرق، بما في ذلك:</p>
                    <ul class="space-y-3">
                      <li class="flex items-start gap-2">
                        <span class="text-blue-500 mt-1">●</span>
                        <span><strong>معلومات تقدمها طوعاً:</strong> مثل اسمك وبريدك الإلكتروني عند الاشتراك في نشرتنا البريدية أو استخدام نموذج "اتصل بنا".</span>
                      </li>
                      <li class="flex items-start gap-2">
                        <span class="text-blue-500 mt-1">●</span>
                        <span><strong>بيانات الاستخدام:</strong> معلومات حول كيفية وصولك واستخدامك للموقع، مثل عنوان IP ونوع المتصفح والصفحات التي تمت زيارتها والوقت المستغرق فيها.</span>
                      </li>
                      <li class="flex items-start gap-2">
                        <span class="text-blue-500 mt-1">●</span>
                        <span><strong>ملفات تعريف الارتباط (Cookies):</strong> نستخدم ملفات تعريف الارتباط لتحسين تجربتك وتخصيص المحتوى.</span>
                      </li>
                    </ul>
                  </section>

                  <section>
                    <h2 class="text-2xl font-bold text-gray-800 mb-4 border-r-4 border-blue-500 pr-4">كيف نستخدم معلوماتك؟</h2>
                    <p class="mb-4">نستخدم المعلومات التي نجمعها للأغراض التالية:</p>
                    <ul class="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <li class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                        <span class="bg-blue-100 text-blue-600 p-2 rounded-lg text-sm">1</span>
                        <span>لتحسين وتخصيص تجربتك على الموقع.</span>
                      </li>
                      <li class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                        <span class="bg-blue-100 text-blue-600 p-2 rounded-lg text-sm">2</span>
                        <span>لإرسال رسائل بريد إلكتروني دورية (للمشتركين).</span>
                      </li>
                      <li class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                        <span class="bg-blue-100 text-blue-600 p-2 rounded-lg text-sm">3</span>
                        <span>للرد على استفساراتك وطلبات الدعم.</span>
                      </li>
                      <li class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                        <span class="bg-blue-100 text-blue-600 p-2 rounded-lg text-sm">4</span>
                        <span>لتحليل استخدام الموقع وتحسين خدماتنا.</span>
                      </li>
                    </ul>
                  </section>

                  <section>
                    <h2 class="text-2xl font-bold text-gray-800 mb-4 border-r-4 border-purple-500 pr-4">الذكاء الاصطناعي والبيانات</h2>
                    <div class="bg-purple-50 p-6 rounded-xl border border-purple-100 text-gray-700 text-base">
                      <p class="mb-2 font-bold text-purple-900">الاستخدام المستقبلي:</p>
                      <p>
                        لمواكبة التطور التقني وتقديم أفضل تجربة ممكنة، قد نستخدم في المستقبل بيانات الاستخدام المجهولة (التي لا تحدد هويتك الشخصية) لتدريب نماذج الذكاء الاصطناعي. الهدف من ذلك هو تحسين تخصيص العروض والكوبونات التي تظهر لك، وفهم اتجاهات التسوق بشكل أفضل.
                      </p>
                      <p class="mt-4 text-sm font-bold">⚠️ تنويه هام: نؤكد أننا لن نستخدم أي معلومات تعريف شخصية مثل اسمك أو بريدك الإلكتروني في هذه العملية دون موافقة صريحة منك.</p>
                    </div>
                  </section>

                  <section>
                    <h2 class="text-2xl font-bold text-gray-800 mb-4 border-r-4 border-orange-500 pr-4">روابط الطرف الثالث</h2>
                    <p>
                      يحتوي موقعنا على روابط لمتاجر ومواقع طرف ثالث (روابط أفلييت). عند النقر على هذه الروابط ومغادرة موقعنا، فإننا لا نتحكم في سياسات الخصوصية الخاصة بتلك المواقع. نوصي بقراءة سياسة الخصوصية الخاصة بكل موقع تزوره.
                    </p>
                  </section>
                  
                  <section>
                    <h2 class="text-2xl font-bold text-gray-800 mb-4 border-r-4 border-green-500 pr-4">أمن البيانات</h2>
                    <p>
                      نتخذ تدابير أمنية معقولة لحماية معلوماتك الشخصية من الوصول غير المصرح به أو التغيير أو الكشف أو الإتلاف. ومع ذلك، لا توجد طريقة نقل عبر الإنترنت أو تخزين إلكتروني آمنة بنسبة 100%.
                    </p>
                  </section>

                  <div class="border-t border-gray-100 pt-8 mt-8">
                    <h2 class="text-xl font-bold text-gray-900 mb-4">هل لديك استفسار؟</h2>
                    <p class="mb-4">إذا كان لديك أي أسئلة حول سياسة الخصوصية هذه، يسعدنا تواصلك معنا.</p>
                    <a [routerLink]="['/', dataService.selectedCountryCode(), 'contact']" class="inline-flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-800 transition">
                      <span>📩</span>
                      تواصل معنا الآن
                    </a>
                  </div>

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
  `
})
export class PrivacyComponent {
  dataService = inject(DataService);
  seoService = inject(SeoService);
  route: ActivatedRoute = inject(ActivatedRoute);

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
          `سياسة الخصوصية | موقع ركن الكوبونات لـ ${country.name}`,
          'اقرأ سياسة الخصوصية لموقع ركن الكوبونات لفهم كيفية جمعنا واستخدامنا وحمايتنا لبياناتك الشخصية.'
        );
      }
    });
  }
}