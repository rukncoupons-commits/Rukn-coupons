import { Component, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DataService } from '../../services/data.service';
import { SeoService } from '../../services/seo.service';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

@Component({
  selector: 'app-about',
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
              
              <!-- Title Section -->
              <div class="border-b border-gray-100 pb-6 mb-8">
                 <h1 class="text-3xl md:text-4xl font-black text-gray-900 mb-3 leading-tight">عن موقع ركن الكوبونات</h1>
                 <p class="text-xl text-gray-500 font-medium">شريكك الذكي للتسوق وتوفير المال في الشرق الأوسط</p>
              </div>

              <div class="text-lg text-gray-600 leading-relaxed space-y-8">
                <p>
                  مرحباً بك في موقع <span class="text-blue-600 font-bold">"ركن الكوبونات"</span>، وجهتك الأولى للحصول على أحدث وأقوى كوبونات الخصم والعروض الحصرية للمتاجر الإلكترونية في الشرق الأوسط، مع تركيز خاص على المملكة العربية السعودية، مصر، والإمارات العربية المتحدة.
                </p>
                
                <section>
                  <h2 class="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
                    <span class="w-1.5 h-8 bg-blue-600 rounded-full"></span>
                    مهمتنا
                  </h2>
                  <p class="mb-4 text-gray-600">
                    في "ركن الكوبونات"، مهمتنا بسيطة: مساعدتك على توفير المال في كل عملية شراء عبر الإنترنت. نحن نؤمن بأن التسوق الذكي لا يعني التنازل عن الجودة، بل يعني الحصول على أفضل المنتجات بأفضل الأسعار الممكنة. نعمل بلا كلل لجمع وتحديث أكواد الخصم بشكل يومي لضمان حصولك على صفقات فعالة ومضمونة.
                  </p>
                </section>

                <section>
                  <h2 class="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
                    <span class="w-1.5 h-8 bg-blue-600 rounded-full"></span>
                    ماذا نقدم؟
                  </h2>
                  <ul class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <li class="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <strong class="block text-gray-900 mb-1">📅 كوبونات محدثة يومياً</strong>
                      <span class="text-sm">يقوم فريقنا بالبحث والتحقق من كل كوبون وعرض لضمان فعاليته قبل نشره على الموقع.</span>
                    </li>
                    <li class="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <strong class="block text-gray-900 mb-1">🌏 تغطية شاملة</strong>
                      <span class="text-sm">نوفر كوبونات لمئات المتاجر المحلية والعالمية التي تخدم منطقتنا، من الأزياء إلى الإلكترونيات.</span>
                    </li>
                    <li class="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <strong class="block text-gray-900 mb-1">💎 عروض حصرية</strong>
                      <span class="text-sm">بالتعاون مع شركائنا، نقدم أكواد خصم خاصة لن تجدها في أي مكان آخر.</span>
                    </li>
                    <li class="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <strong class="block text-gray-900 mb-1">🚀 سهولة الاستخدام</strong>
                      <span class="text-sm">تصميم بسيط وسريع يتيح لك العثور على الكوبون ونسخه بضغطة زر واحدة.</span>
                    </li>
                  </ul>
                </section>

                <section>
                  <h2 class="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-3">
                    <span class="w-1.5 h-8 bg-blue-600 rounded-full"></span>
                    قيمنا
                  </h2>
                  <p class="mb-4">نحن نلتزم بثلاث قيم أساسية توجه عملنا اليومي:</p>
                  <div class="space-y-3">
                    <div class="flex items-start gap-3">
                      <div class="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs mt-1 shrink-0">✓</div>
                      <div>
                        <strong class="text-gray-900">المصداقية:</strong>
                        <span class="text-gray-600"> ثقتك هي أولويتنا. نحن نضمن أن كل كوبون منشور على موقعنا تم التحقق منه ويعمل.</span>
                      </div>
                    </div>
                    <div class="flex items-start gap-3">
                      <div class="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs mt-1 shrink-0">✓</div>
                      <div>
                        <strong class="text-gray-900">التوفير:</strong>
                        <span class="text-gray-600"> هدفنا هو تحقيق أقصى قيمة لزوارنا. نحن نبحث عن الصفقات التي توفر لك المال الحقيقي.</span>
                      </div>
                    </div>
                    <div class="flex items-start gap-3">
                      <div class="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs mt-1 shrink-0">✓</div>
                      <div>
                        <strong class="text-gray-900">البساطة:</strong>
                        <span class="text-gray-600"> تجربة المستخدم يجب أن تكون سهلة ومباشرة. لا تعقيدات، فقط توفير بضغطة زر.</span>
                      </div>
                    </div>
                  </div>
                </section>

                <div class="bg-blue-50 p-6 rounded-2xl border border-blue-100 text-center mt-8">
                  <p class="font-bold text-blue-900 text-xl mb-2">شكراً لزيارتك موقع "ركن الكوبونات"</p>
                  <p class="text-blue-700">نتمنى لك تجربة تسوق ممتعة وموفرة!</p>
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
export class AboutComponent {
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
          `عن موقع ركن الكوبونات | كوبونات خصم لـ ${country.name}`,
          'تعرف على مهمتنا في توفير أفضل كوبونات الخصم والعروض الحصرية في الشرق الأوسط. موقع ركن الكوبونات هو وجهتك للتسوق الذكي.'
        );
      }
    });
  }
}