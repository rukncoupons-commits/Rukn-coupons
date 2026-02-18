import { Component, Input, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-admin-seo-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div [formGroup]="parentForm" class="bg-gray-50 border border-gray-200 rounded-xl p-6 mt-8">
      <h3 class="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span>🔍</span> تحسين محركات البحث (SEO)
      </h3>

      <div class="grid grid-cols-1 xl:grid-cols-2 gap-10">
        
        <!-- Form Inputs -->
        <div formGroupName="seo" class="space-y-6">
          
          <!-- Basic SEO -->
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">عنوان الميتا (Meta Title)</label>
              <input formControlName="metaTitle" type="text" maxlength="60" class="w-full bg-white text-gray-900 border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all">
              <div class="flex justify-between mt-1 text-xs text-gray-500">
                <span>العنوان الذي يظهر في نتائج البحث.</span>
                <span [class.text-red-500]="(parentForm.get('seo.metaTitle')?.value?.length || 0) > 60">
                   {{ parentForm.get('seo.metaTitle')?.value?.length || 0 }} / 60
                </span>
              </div>
            </div>

            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">وصف الميتا (Meta Description)</label>
              <textarea formControlName="metaDescription" rows="3" maxlength="160" class="w-full bg-white text-gray-900 border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"></textarea>
              <div class="flex justify-between mt-1 text-xs text-gray-500">
                <span>الوصف أسفل العنوان في جوجل. كلمات مفتاحية: كود خصم، كوبون.</span>
                <span [class.text-red-500]="(parentForm.get('seo.metaDescription')?.value?.length || 0) > 160">
                   {{ parentForm.get('seo.metaDescription')?.value?.length || 0 }} / 160
                </span>
              </div>
            </div>

            <!-- Note: We are editing the parent's actual slug here for simplicity in data binding -->
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">رابط الصفحة (SEO Friendly URL)</label>
              <div class="flex items-center">
                 <span class="bg-gray-100 border border-r-0 border-gray-300 px-3 py-2.5 rounded-r-lg text-gray-500 text-sm dir-ltr">/store/</span>
                 <input [formControlName]="'slug'" type="text" class="flex-1 bg-white text-gray-900 border border-gray-300 p-2.5 rounded-l-lg focus:ring-2 focus:ring-blue-500 outline-none dir-ltr font-mono text-sm transition-all">
              </div>
              <p class="text-xs text-gray-500 mt-1">رابط نظيف ومقروء (مثال: noon-saudi-coupon).</p>
            </div>
          </div>

          <div class="border-t border-gray-200 my-6"></div>

          <!-- Social SEO (Open Graph) -->
          <div class="space-y-4">
             <h4 class="font-bold text-gray-800 text-sm">إعدادات المشاركة (Open Graph)</h4>
             
             <div>
               <label class="block text-sm font-medium text-gray-700 mb-1">عنوان المشاركة (OG Title)</label>
               <input formControlName="ogTitle" type="text" class="w-full bg-white text-gray-900 border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all">
               <p class="text-xs text-gray-500 mt-1">العنوان عند المشاركة على فيسبوك/تويتر.</p>
             </div>

             <div>
               <label class="block text-sm font-medium text-gray-700 mb-1">وصف المشاركة (OG Description)</label>
               <textarea formControlName="ogDescription" rows="2" class="w-full bg-white text-gray-900 border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"></textarea>
               <p class="text-xs text-gray-500 mt-1">الوصف المختصر الذي يظهر في بطاقة الرابط.</p>
             </div>

             <div>
               <label class="block text-sm font-medium text-gray-700 mb-1">صورة المشاركة (OG Image)</label>
               <input formControlName="ogImage" type="text" placeholder="https://..." class="w-full bg-white text-gray-900 border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-left transition-all" dir="ltr">
               <p class="text-xs text-gray-500 mt-1">رابط صورة جذابة (يفضل مقاس 1200x630).</p>
             </div>
          </div>

        </div>

        <!-- Live Preview -->
        <div>
           <h4 class="font-bold text-gray-800 mb-4 text-center">معاينة حية (Live Preview)</h4>
           
           <!-- Google Preview -->
           <div class="mb-8">
             <div class="text-xs text-gray-400 mb-2 uppercase tracking-wide font-bold">Google Search Result</div>
             <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 max-w-[600px]">
               <div class="flex items-center gap-2 mb-1">
                  <div class="bg-gray-200 rounded-full w-7 h-7 flex items-center justify-center text-xs">🌐</div>
                  <div>
                     <div class="text-xs text-gray-800">Rukn Al Coupons</div>
                     <div class="text-xs text-gray-500 dir-ltr">https://rukn-coupons.com/{{ parentForm.get('seo.slug')?.value || 'page-url' }}</div>
                  </div>
               </div>
               <div class="text-[#1a0dab] text-xl font-medium hover:underline cursor-pointer truncate">
                 {{ parentForm.get('seo.metaTitle')?.value || 'عنوان الصفحة الافتراضي - ركن الكوبونات' }}
               </div>
               <div class="text-sm text-gray-600 mt-1 line-clamp-2">
                 {{ parentForm.get('seo.metaDescription')?.value || 'وصف الصفحة يظهر هنا. أضف وصفاً جذاباً يحتوي على كلمات مفتاحية لزيادة نسبة النقر.' }}
               </div>
             </div>
           </div>

           <!-- Social Preview -->
           <div>
             <div class="text-xs text-gray-400 mb-2 uppercase tracking-wide font-bold">Facebook / Twitter Card</div>
             <div class="bg-gray-100 rounded-lg border border-gray-300 max-w-[500px] overflow-hidden">
                <!-- Image -->
                <div class="w-full h-[260px] bg-gray-200 flex items-center justify-center overflow-hidden relative">
                   @if (parentForm.get('seo.ogImage')?.value) {
                     <img [src]="parentForm.get('seo.ogImage')?.value" class="w-full h-full object-cover">
                   } @else {
                     <span class="text-gray-400 text-4xl">🖼️</span>
                     <span class="text-gray-500 text-sm absolute bottom-4">No Image</span>
                   }
                </div>
                <!-- Text -->
                <div class="p-3 bg-gray-100 border-t border-gray-200">
                   <div class="text-xs text-gray-500 uppercase mb-1">RUKN-COUPONS.COM</div>
                   <div class="font-bold text-gray-900 leading-tight mb-1">
                     {{ parentForm.get('seo.ogTitle')?.value || parentForm.get('seo.metaTitle')?.value || 'عنوان المشاركة' }}
                   </div>
                   <div class="text-sm text-gray-600 line-clamp-1">
                     {{ parentForm.get('seo.ogDescription')?.value || parentForm.get('seo.metaDescription')?.value || 'وصف مختصر للمشاركة...' }}
                   </div>
                </div>
             </div>
           </div>

        </div>

      </div>
    </div>
  `,
  styles: [`
    .dir-ltr { direction: ltr; }
  `]
})
export class AdminSeoFormComponent {
  @Input({ required: true }) parentForm!: FormGroup;
}