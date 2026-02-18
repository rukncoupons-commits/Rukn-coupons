import { Component, inject, signal, effect, computed, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DataService, Store, Coupon, Category, TrackingConfig, Slide, AdBanner, SocialConfig, Rule, RuleCondition, RuleAction, BlogPost, FAQItem } from '../../services/data.service';
import { ToastService } from '../../services/toast.service'; 
import { AuthService } from '../../services/auth.service';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup, FormsModule, FormArray } from '@angular/forms';
import { AdminSeoFormComponent } from '../../components/admin-seo-form/admin-seo-form.component';

declare var Quill: any;

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule, AdminSeoFormComponent],
  template: `
    <div class="flex h-screen bg-slate-50 font-sans overflow-hidden dir-rtl">
      
      <!-- Sidebar -->
      <aside class="w-64 bg-white border-l border-slate-200 flex flex-col shrink-0 z-30 transition-all duration-300">
        <div class="h-16 flex items-center px-6 border-b border-slate-100">
           <div class="flex items-center gap-3 text-blue-700">
             <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-lg font-bold text-white">R</div>
             <h1 class="text-lg font-bold tracking-tight">لوحة التحكم</h1>
           </div>
        </div>

        <nav class="flex-1 px-3 py-6 space-y-1 overflow-y-auto custom-scrollbar">
          <p class="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">القائمة الرئيسية</p>
          
          <button (click)="switchTab('dashboard')" [class]="getTabClass('dashboard')">
            <span class="text-lg opacity-70 w-6 text-center">📊</span>
            <span class="font-medium">لوحة القيادة</span>
          </button>

          <p class="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mt-6 mb-2">إدارة المحتوى</p>

          <button (click)="switchTab('stores')" [class]="getTabClass('stores')">
            <span class="text-lg opacity-70 w-6 text-center">🏬</span>
            <span class="font-medium flex-1 text-right">المتاجر</span>
            <span class="bg-slate-100 text-slate-600 text-[10px] font-bold py-0.5 px-2 rounded-full">{{ dataService.stores().length }}</span>
          </button>
          
          <button (click)="switchTab('coupons')" [class]="getTabClass('coupons')">
            <span class="text-lg opacity-70 w-6 text-center">🎟️</span>
            <span class="font-medium flex-1 text-right">الكوبونات</span>
            <span class="bg-slate-100 text-slate-600 text-[10px] font-bold py-0.5 px-2 rounded-full">{{ dataService.coupons().length }}</span>
          </button>
          
          <button (click)="switchTab('categories')" [class]="getTabClass('categories')">
            <span class="text-lg opacity-70 w-6 text-center">📂</span>
            <span class="font-medium">التصنيفات</span>
          </button>

          <button (click)="switchTab('blog')" [class]="getTabClass('blog')">
            <span class="text-lg opacity-70 w-6 text-center">📝</span>
            <span class="font-medium">المدونة والمقالات</span>
            <span class="bg-purple-100 text-purple-700 text-[10px] font-bold py-0.5 px-2 rounded-full">جديد</span>
          </button>

          <p class="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mt-6 mb-2">الإعلانات والمظهر</p>

          <button (click)="switchTab('sliders')" [class]="getTabClass('sliders')">
            <span class="text-lg opacity-70 w-6 text-center">🖼️</span>
            <span class="font-medium">سلايدر الرئيسية</span>
          </button>

          <button (click)="switchTab('banners')" [class]="getTabClass('banners')">
            <span class="text-lg opacity-70 w-6 text-center">📢</span>
            <span class="font-medium">الإعلانات الجانبية</span>
          </button>
          
          <p class="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mt-6 mb-2">النظام</p>

          <button (click)="switchTab('rules')" [class]="getTabClass('rules')">
            <span class="text-lg opacity-70 w-6 text-center">⚡</span>
            <span class="font-medium">محرك القواعد</span>
          </button>

          <button (click)="switchTab('tracking')" [class]="getTabClass('tracking')">
            <span class="text-lg opacity-70 w-6 text-center">🎯</span>
            <span class="font-medium">أكواد التتبع</span>
          </button>

          <button (click)="switchTab('social')" [class]="getTabClass('social')">
            <span class="text-lg opacity-70 w-6 text-center">📲</span>
            <span class="font-medium">تواصل اجتماعي</span>
          </button>
        </nav>

        <div class="p-4 border-t border-slate-100 space-y-2">
          <a routerLink="/" class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
             <span>🏠</span> زيارة الموقع
          </a>
          <button (click)="authService.logout()" class="flex items-center gap-3 px-3 py-2 w-full text-right rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
             <span>🚪</span> تسجيل الخروج
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50 relative">
        
        <!-- Top Bar -->
        <header class="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 shrink-0 z-20 shadow-sm">
           <h2 class="text-xl font-bold text-slate-800">{{ getPageTitle() }}</h2>
           <div class="flex items-center gap-4">
              <div class="text-sm font-medium text-slate-500 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
                {{ todayDate | date:'fullDate' }}
              </div>
              <div class="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-sm">A</div>
           </div>
        </header>

        <!-- Scrollable Content Area -->
        <div class="flex-1 overflow-y-auto p-6 md:p-8 scroll-smooth custom-scrollbar">
          <div class="max-w-7xl mx-auto pb-20">
          
          <!-- ================= DASHBOARD TAB ================= -->
          @if (activeTab() === 'dashboard') {
             <div class="animate-fade-in space-y-8">
               <!-- Stats Cards -->
               <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                 <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between h-36">
                   <div class="flex justify-between items-start">
                     <div><p class="text-slate-500 text-sm font-medium mb-1">المتاجر النشطة</p><h3 class="text-3xl font-black text-slate-800">{{ dataService.stores().length }}</h3></div>
                     <span class="p-3 bg-purple-50 text-purple-600 rounded-xl text-xl">🏬</span>
                   </div>
                   <div class="text-xs text-slate-400 mt-auto">متجر مسجل في النظام</div>
                 </div>
                 <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between h-36">
                   <div class="flex justify-between items-start">
                     <div><p class="text-slate-500 text-sm font-medium mb-1">الكوبونات</p><h3 class="text-3xl font-black text-slate-800">{{ dataService.coupons().length }}</h3></div>
                     <span class="p-3 bg-green-50 text-green-600 rounded-xl text-xl">🎟️</span>
                   </div>
                   <div class="text-xs text-slate-400 mt-auto">كوبون وعرض فعال</div>
                 </div>
                 <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between h-36">
                   <div class="flex justify-between items-start">
                     <div><p class="text-slate-500 text-sm font-medium mb-1">إجمالي التفاعل</p><h3 class="text-3xl font-black text-slate-800">{{ totalUsage() | number }}</h3></div>
                     <span class="p-3 bg-blue-50 text-blue-600 rounded-xl text-xl">🔥</span>
                   </div>
                   <div class="text-xs text-slate-400 mt-auto">عمليات نسخ ومشاهدة</div>
                 </div>
                 <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between h-36">
                   <div class="flex justify-between items-start">
                     <div><p class="text-slate-500 text-sm font-medium mb-1">القواعد النشطة</p><h3 class="text-3xl font-black text-slate-800">{{ dataService.rules().length }}</h3></div>
                     <span class="p-3 bg-yellow-50 text-yellow-600 rounded-xl text-xl">⚡</span>
                   </div>
                   <div class="text-xs text-slate-400 mt-auto">قاعدة تحكم تلقائية</div>
                 </div>
               </div>

               <!-- Quick Alerts -->
               @if(expiredActiveCoupons().length > 0) {
                 <div class="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
                    <div class="flex items-center gap-3">
                       <span class="text-2xl">⚠️</span>
                       <div>
                          <h4 class="font-bold text-red-800">تنبيه: يوجد {{ expiredActiveCoupons().length }} كوبون منتهي الصلاحية وما زال نشطاً</h4>
                          <p class="text-xs text-red-600">يرجى مراجعة قسم الكوبونات لتعطيلها أو تمديد صلاحيتها.</p>
                       </div>
                    </div>
                    <button (click)="switchTab('coupons')" class="bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-50">مراجعة</button>
                 </div>
               }
             </div>
          }

          <!-- ================= STORES TAB ================= -->
          @if (activeTab() === 'stores') {
            <!-- ... existing stores code ... -->
            <div class="animate-fade-in">
               @if (!showStoreForm()) {
                 <div class="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                    <div class="relative w-full md:w-96">
                       <input [ngModel]="storeSearchQuery()" (ngModelChange)="onStoreSearchChange($event)" placeholder="بحث عن متجر..." class="form-input pl-10">
                       <span class="absolute left-3 top-2.5 text-slate-400">🔍</span>
                    </div>
                    <button (click)="initCreateStore()" class="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-bold shadow-lg hover:bg-blue-700 transition flex items-center gap-2"><span>+</span> إضافة متجر</button>
                 </div>

                 <!-- Stores Grid -->
                 <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    @for (store of filteredStores(); track store.id) {
                       <div class="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4 hover:shadow-md transition-shadow group relative">
                          <img [src]="store.logoUrl" class="w-16 h-16 rounded-full border border-gray-100 object-contain p-1">
                          <div class="flex-1 min-w-0">
                             <div class="flex justify-between items-start">
                                <h3 class="font-bold text-slate-800 truncate">{{ store.name }}</h3>
                                <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity absolute top-4 left-4 bg-white/90 p-1 rounded shadow-sm">
                                   <button (click)="initEditStore(store)" class="text-blue-600 p-1 hover:bg-blue-50 rounded">✏️</button>
                                   <button (click)="deleteStore(store.id)" class="text-red-600 p-1 hover:bg-red-50 rounded">🗑️</button>
                                </div>
                             </div>
                             <p class="text-xs text-slate-500 mb-1 truncate">{{ store.slug }}</p>
                             <div class="flex items-center gap-2 text-[10px]">
                                <span class="bg-slate-100 px-2 py-0.5 rounded text-slate-600">{{ getCategoryName(store.category) }}</span>
                                <span [class]="store.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'" class="px-2 py-0.5 rounded cursor-pointer" (click)="toggleStoreStatus(store)">{{ store.isActive ? 'نشط' : 'غير نشط' }}</span>
                             </div>
                          </div>
                       </div>
                    }
                 </div>
               }

               @if (showStoreForm()) {
                  <!-- Store Form (re-rendering for context but content is same) -->
                  <div class="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
                     <div class="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                        <h3 class="font-bold text-lg text-slate-800">{{ isEditingStore() ? 'تعديل متجر' : 'إضافة متجر جديد' }}</h3>
                        <button (click)="cancelStoreForm()" class="text-slate-400 hover:text-red-500 text-2xl">×</button>
                     </div>
                     
                     <form [formGroup]="storeForm" (ngSubmit)="submitStore()" class="p-6 space-y-6">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">اسم المتجر</label>
                              <input formControlName="name" class="form-input">
                           </div>
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">التصنيف</label>
                              <select formControlName="category" class="form-select">
                                 <option value="">اختر تصنيف...</option>
                                 @for (cat of dataService.categories(); track cat.id) {
                                    <option [value]="cat.slug">{{ cat.name }}</option>
                                 }
                              </select>
                           </div>
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">رابط الشعار (Logo URL)</label>
                              <input formControlName="logoUrl" class="form-input dir-ltr">
                           </div>
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">رابط المتجر (Affiliate URL)</label>
                              <input formControlName="storeUrl" class="form-input dir-ltr">
                           </div>
                        </div>

                        <!-- Countries -->
                        <div class="bg-slate-50 p-4 rounded-lg border border-slate-200">
                           <label class="block text-sm font-bold text-slate-700 mb-2">الدول المدعومة</label>
                           <div class="flex gap-4 flex-wrap">
                              @for (country of dataService.countries(); track country.code) {
                                 <label class="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded border border-gray-200 shadow-sm hover:border-blue-400">
                                    <input type="checkbox" [checked]="isStoreCountryChecked(country.code)" (change)="toggleStoreCountry(country.code, $event)" class="rounded text-blue-600">
                                    <span>{{ country.name }}</span>
                                 </label>
                              }
                           </div>
                        </div>

                        <!-- Descriptions -->
                        <div>
                           <label class="block text-sm font-bold text-slate-700 mb-1">وصف مختصر</label>
                           <textarea formControlName="description" rows="2" class="form-input"></textarea>
                        </div>

                        <div>
                           <label class="block text-sm font-bold text-slate-700 mb-1">وصف تفصيلي (SEO Content)</label>
                           <!-- Quill Editor Container -->
                           <div #editorContainer class="bg-white h-64"></div>
                        </div>

                        <!-- Extra Info -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">معلومات الشحن</label>
                              <input formControlName="shippingInfo" class="form-input" placeholder="مثال: شحن مجاني للطلبات فوق 200 ريال">
                           </div>
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">سياسة الإرجاع</label>
                              <input formControlName="returnPolicy" class="form-input" placeholder="مثال: إرجاع مجاني خلال 14 يوم">
                           </div>
                        </div>

                        <!-- SEO Component -->
                        <app-admin-seo-form [parentForm]="storeForm"></app-admin-seo-form>

                        <div class="pt-6 border-t border-slate-200 flex justify-end gap-3">
                           <button type="button" (click)="cancelStoreForm()" class="px-6 py-2.5 rounded-lg border border-slate-300 font-bold hover:bg-slate-50">إلغاء</button>
                           <button type="submit" [disabled]="isSubmitting()" class="px-8 py-2.5 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-lg">
                              {{ isSubmitting() ? 'جاري الحفظ...' : 'حفظ المتجر' }}
                           </button>
                        </div>
                     </form>
                  </div>
               }
            </div>
          }

          <!-- ================= COUPONS TAB ================= -->
          @if (activeTab() === 'coupons') {
             <div class="animate-fade-in">
               @if (!showCouponForm()) {
                  <!-- Table View -->
                  <div class="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                     <div class="relative w-full md:w-96">
                        <input [ngModel]="couponSearchQuery()" (ngModelChange)="onCouponSearchChange($event)" placeholder="بحث عن كوبون..." class="form-input pl-10">
                        <span class="absolute left-3 top-2.5 text-slate-400">🔍</span>
                     </div>
                     <button (click)="initCreateCoupon()" class="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-bold shadow-lg hover:bg-blue-700 transition flex items-center gap-2"><span>+</span> إضافة كوبون</button>
                  </div>

                  <div class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                     <table class="w-full text-right">
                        <thead class="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase font-bold">
                           <tr>
                              <th class="px-6 py-4">العنوان / الكود</th>
                              <th class="px-6 py-4">المتجر</th>
                              <th class="px-6 py-4">الحالة</th>
                              <th class="px-6 py-4">الاستخدام</th>
                              <th class="px-6 py-4">إجراءات</th>
                           </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                           @for (coupon of filteredCoupons(); track coupon.id) {
                              <tr [class]="getCouponRowClass(coupon.expiryDate)" class="transition-colors group">
                                 <td class="px-6 py-4">
                                    <div class="font-bold text-slate-800">{{ coupon.title }}</div>
                                    <div class="flex items-center gap-2 mt-1">
                                       @if(coupon.code) { 
                                          <span class="inline-block bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded border border-blue-100 font-mono dir-ltr">{{ coupon.code }}</span> 
                                       } @else {
                                          <span class="inline-block bg-yellow-50 text-yellow-700 text-xs px-2 py-0.5 rounded border border-yellow-100">عرض تلقائي</span>
                                       }
                                       
                                       <!-- Expiry Indicator -->
                                       @if(getCouponExpiryStatus(coupon.expiryDate) === 'expired') {
                                          <span class="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold">منتهي: {{ coupon.expiryDate }}</span>
                                       } @else if(getCouponExpiryStatus(coupon.expiryDate) === 'soon') {
                                          <span class="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">ينتهي قريباً: {{ coupon.expiryDate }}</span>
                                       }
                                    </div>
                                 </td>
                                 <td class="px-6 py-4 text-sm text-slate-600">{{ getStoreName(coupon.storeId) }}</td>
                                 <td class="px-6 py-4">
                                    <button (click)="toggleCouponStatus(coupon)" [class]="coupon.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'" class="px-3 py-1 rounded-full text-xs font-bold w-20 text-center transition-colors">
                                       {{ coupon.isActive ? 'نشط' : 'معطل' }}
                                    </button>
                                 </td>
                                 <td class="px-6 py-4 text-sm font-mono">{{ coupon.usedCount }}</td>
                                 <td class="px-6 py-4 flex gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                    <button (click)="initEditCoupon(coupon)" class="text-blue-600 hover:bg-blue-50 p-2 rounded transition">✏️</button>
                                    <button (click)="deleteCoupon(coupon.id)" class="text-red-600 hover:bg-red-50 p-2 rounded transition">🗑️</button>
                                 </td>
                              </tr>
                           }
                        </tbody>
                     </table>
                     @if (filteredCoupons().length === 0) {
                        <div class="p-8 text-center text-slate-400">لا توجد كوبونات تطابق البحث.</div>
                     }
                  </div>
               }

               @if (showCouponForm()) {
                  <!-- MODERN OVERLAY MODAL -->
                  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
                     <div class="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto custom-scrollbar animate-slide-up relative">
                        
                        <!-- Header -->
                        <div class="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-100 px-8 py-5 flex justify-between items-center">
                           <div>
                              <h3 class="font-bold text-xl text-slate-800">{{ isEditingCoupon() ? 'تعديل كوبون' : 'إضافة كوبون جديد' }}</h3>
                              <p class="text-xs text-slate-500 mt-1">قم بتعبئة التفاصيل أدناه لنشر العرض.</p>
                           </div>
                           <button (click)="cancelCouponForm()" class="bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 p-2 rounded-full transition-colors">
                              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                           </button>
                        </div>
                        
                        <form [formGroup]="couponForm" (ngSubmit)="submitCoupon()" class="p-8 space-y-8">
                           
                           <!-- Row 1: Store & Code -->
                           <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                              <!-- Store -->
                              <div>
                                 <label class="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                                    <span>🏬</span> المتجر
                                 </label>
                                 <div class="relative">
                                    <select formControlName="storeId" class="form-select w-full">
                                       <option value="">-- اختر المتجر --</option>
                                       @for (store of dataService.stores(); track store.id) {
                                          <option [value]="store.id">{{ store.name }}</option>
                                       }
                                    </select>
                                 </div>
                              </div>

                              <!-- Code -->
                              <div>
                                 <label class="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                                    <span>✂️</span> الكود <span class="text-slate-400 font-normal text-xs">(اتركه فارغاً للعروض التلقائية)</span>
                                 </label>
                                 <input formControlName="code" class="form-input text-center font-mono text-lg tracking-wider font-bold text-blue-700 placeholder:text-slate-300 placeholder:font-sans uppercase dir-ltr" placeholder="مثال: NOON20">
                              </div>
                           </div>

                           <!-- Row 2: Basic Info -->
                           <div class="grid grid-cols-1 md:grid-cols-12 gap-6 bg-slate-50 p-6 rounded-xl border border-slate-100">
                              <div class="md:col-span-8">
                                 <label class="block text-sm font-bold text-slate-700 mb-2">عنوان العرض</label>
                                 <input formControlName="title" class="form-input font-bold" placeholder="مثال: خصم 20% على جميع المنتجات">
                              </div>
                              <div class="md:col-span-4">
                                 <label class="block text-sm font-bold text-slate-700 mb-2">قيمة الخصم</label>
                                 <input formControlName="discountValue" class="form-input dir-ltr font-bold text-green-600" placeholder="e.g. 50% OFF">
                              </div>
                              <div class="md:col-span-12">
                                 <label class="block text-sm font-bold text-slate-700 mb-2">الوصف (اختياري)</label>
                                 <textarea formControlName="description" rows="2" class="form-input text-sm" placeholder="تفاصيل إضافية عن العرض..."></textarea>
                              </div>
                           </div>

                           <!-- Row 3: Tracking & Dates -->
                           <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                              <div>
                                 <label class="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                                    <span>🔗</span> رابط الأفلييت (Affiliate Link)
                                 </label>
                                 <input formControlName="affiliateLink" class="form-input dir-ltr text-blue-600 text-sm" placeholder="https://tracking.link/...">
                              </div>
                              <div>
                                 <label class="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                                    <span>📅</span> تاريخ الانتهاء
                                 </label>
                                 <input type="date" formControlName="expiryDate" class="form-input dir-ltr">
                              </div>
                           </div>

                           <!-- Row 4: Settings & Flags -->
                           <div>
                              <h4 class="text-sm font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">الإعدادات والحالة</h4>
                              
                              <div class="flex flex-wrap gap-4 mb-6">
                                 <!-- Exclusive Toggle -->
                                 <label class="cursor-pointer select-none">
                                    <input type="checkbox" formControlName="isExclusive" class="peer sr-only">
                                    <div class="px-4 py-2 rounded-lg border-2 border-slate-200 text-slate-500 font-bold peer-checked:bg-red-50 peer-checked:text-red-600 peer-checked:border-red-200 transition-all flex items-center gap-2">
                                       <span>🔥</span> عرض حصري
                                    </div>
                                 </label>

                                 <!-- Verified Toggle -->
                                 <label class="cursor-pointer select-none">
                                    <input type="checkbox" formControlName="isVerified" class="peer sr-only">
                                    <div class="px-4 py-2 rounded-lg border-2 border-slate-200 text-slate-500 font-bold peer-checked:bg-green-50 peer-checked:text-green-600 peer-checked:border-green-200 transition-all flex items-center gap-2">
                                       <span>✅</span> تم التحقق
                                    </div>
                                 </label>

                                 <!-- Active Toggle -->
                                 <label class="cursor-pointer select-none">
                                    <input type="checkbox" formControlName="isActive" class="peer sr-only">
                                    <div class="px-4 py-2 rounded-lg border-2 border-slate-200 text-slate-500 font-bold peer-checked:bg-blue-50 peer-checked:text-blue-600 peer-checked:border-blue-200 transition-all flex items-center gap-2">
                                       <span>⚡</span> مفعل (نشط)
                                    </div>
                                 </label>
                              </div>

                              <!-- Countries Pills -->
                              <label class="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">الدول المستهدفة</label>
                              <div class="flex gap-2 flex-wrap">
                                 @for (country of dataService.countries(); track country.code) {
                                    <label class="cursor-pointer select-none">
                                       <input type="checkbox" 
                                              [checked]="isCouponCountryChecked(country.code)" 
                                              (change)="toggleCouponCountry(country.code, $event)"
                                              class="peer sr-only">
                                       <div class="px-3 py-1.5 rounded-full border border-slate-200 text-sm text-slate-600 peer-checked:bg-slate-800 peer-checked:text-white peer-checked:border-slate-800 transition-all flex items-center gap-2 hover:bg-slate-50">
                                          <img [src]="'https://cdnjs.cloudflare.com/ajax/libs/flag-icons/7.2.3/flags/1x1/' + country.code + '.svg'" class="w-4 h-4 rounded-full object-cover">
                                          {{ country.name }}
                                       </div>
                                    </label>
                                 }
                              </div>
                           </div>

                           <!-- Actions -->
                           <div class="pt-6 border-t border-slate-100 flex justify-end gap-3 sticky bottom-0 bg-white pb-2">
                              <button type="button" (click)="cancelCouponForm()" class="px-6 py-3 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors">إلغاء</button>
                              <button type="submit" [disabled]="isSubmitting()" class="px-8 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all transform active:scale-95 flex items-center gap-2">
                                 @if(isSubmitting()) {
                                    <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    جاري الحفظ...
                                 } @else {
                                    <span>💾 حفظ الكوبون</span>
                                 }
                              </button>
                           </div>
                        </form>
                     </div>
                  </div>
               }
            </div>
          }

          <!-- ================= CATEGORIES TAB ================= -->
          @if (activeTab() === 'categories') {
             <div class="animate-fade-in max-w-4xl mx-auto">
               <!-- Existing Categories Content -->
               @if(showCategoryForm()) {
                  <div class="bg-white p-6 rounded-xl border border-slate-200 shadow-lg mb-8">
                     <h3 class="font-bold text-lg mb-4">{{ isEditingCategory() ? 'تعديل التصنيف' : 'إضافة تصنيف جديد' }}</h3>
                     <form [formGroup]="categoryForm" (ngSubmit)="submitCategory()" class="space-y-4">
                        <div class="grid grid-cols-3 gap-4">
                           <div class="col-span-1">
                              <label class="block text-sm font-bold mb-1">الأيقونة</label>
                              <input formControlName="icon" class="form-input text-center text-2xl" placeholder="🏷️">
                           </div>
                           <div class="col-span-2">
                              <label class="block text-sm font-bold mb-1">اسم التصنيف</label>
                              <input formControlName="name" class="form-input">
                           </div>
                        </div>
                        <div>
                           <label class="block text-sm font-bold mb-1">الاسم اللطيف (Slug)</label>
                           <input formControlName="slug" class="form-input dir-ltr bg-gray-50">
                        </div>
                        <div class="flex justify-end gap-3 pt-2">
                           <button type="button" (click)="cancelCategoryForm()" class="px-4 py-2 border rounded hover:bg-gray-50">إلغاء</button>
                           <button type="submit" class="px-6 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700">حفظ</button>
                        </div>
                     </form>
                  </div>
               }

               <div class="flex justify-between items-center mb-6">
                  <h3 class="font-bold text-xl text-slate-800">التصنيفات الحالية</h3>
                  
                  <div class="flex gap-3">
                     <!-- RESET BUTTON -->
                     <button (click)="resetCategories()" [disabled]="isSubmitting()" class="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-bold shadow hover:bg-gray-300 transition flex items-center gap-2">
                        <span>🔄</span> إعادة هيكلة التصنيفات
                     </button>
                     
                     @if(!showCategoryForm()) {
                        <button (click)="initCreateCategory()" class="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold shadow hover:bg-blue-700">إضافة تصنيف</button>
                     }
                  </div>
               </div>

               <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  @for (cat of dataService.categories(); track cat.id) {
                     <div class="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center group">
                        <div class="flex items-center gap-3">
                           <span class="text-3xl bg-slate-50 p-2 rounded-lg">{{ cat.icon }}</span>
                           <div>
                              <div class="font-bold text-slate-800">{{ cat.name }}</div>
                              <div class="text-xs text-slate-400 font-mono">{{ cat.slug }}</div>
                              <div class="flex items-center gap-2 text-[10px] text-gray-500 mt-1">
                                 @if(cat.countryCode) { <span class="bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded border border-blue-100 uppercase">{{ cat.countryCode }}</span> }
                                 @if(cat.parentId) { <span class="bg-gray-100 px-1.5 py-0.5 rounded">Child</span> }
                                 @else { <span class="bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded border border-purple-100">Parent</span> }
                              </div>
                           </div>
                        </div>
                        <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button (click)="initEditCategory(cat)" class="text-blue-600 hover:bg-blue-50 p-2 rounded">✏️</button>
                           <button (click)="deleteCategory(cat.id)" class="text-red-600 hover:bg-red-50 p-2 rounded">🗑️</button>
                        </div>
                     </div>
                  }
               </div>
             </div>
          }

          <!-- ================= SLIDERS TAB (NEW) ================= -->
          @if (activeTab() === 'sliders') {
             <div class="animate-fade-in max-w-5xl mx-auto">
               
               <div class="flex justify-between items-center mb-6">
                  <div>
                     <h3 class="text-xl font-bold text-slate-800">إدارة صور السلايدر (Hero Section)</h3>
                     <p class="text-sm text-slate-500">تحكم في الصور والعروض الرئيسية التي تظهر في أعلى الصفحة.</p>
                  </div>
                  @if(!showSlideForm()) {
                     <button (click)="initCreateSlide()" class="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-bold shadow-lg hover:bg-blue-700 transition flex items-center gap-2"><span>+</span> إضافة شريحة</button>
                  }
               </div>

               @if(showSlideForm()) {
                  <div class="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden mb-8 animate-slide-up">
                     <div class="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                        <h4 class="font-bold text-slate-800 text-lg">{{ isEditingSlide() ? 'تعديل الشريحة' : 'إضافة شريحة جديدة' }}</h4>
                        <button (click)="showSlideForm.set(false)" class="text-slate-400 hover:text-red-500 text-xl">✕</button>
                     </div>
                     <form [formGroup]="slideForm" (ngSubmit)="submitSlide()" class="p-6 space-y-6">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">العنوان الرئيسي</label>
                              <input formControlName="title" class="form-input">
                           </div>
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">رابط الصورة (Image URL)</label>
                              <input formControlName="image" class="form-input dir-ltr">
                           </div>
                        </div>
                        
                        <div>
                           <label class="block text-sm font-bold text-slate-700 mb-1">الوصف الفرعي</label>
                           <textarea formControlName="description" rows="2" class="form-input"></textarea>
                        </div>

                        <div>
                           <label class="block text-sm font-bold text-slate-700 mb-1">رابط الوجهة (عند النقر)</label>
                           <input formControlName="linkUrl" class="form-input dir-ltr">
                        </div>

                        <div class="bg-slate-50 p-4 rounded-lg border border-slate-200">
                           <label class="block text-sm font-bold text-slate-700 mb-2">الدول المستهدفة (اتركه فارغاً للكل)</label>
                           <div class="flex gap-4 flex-wrap">
                              @for (country of dataService.countries(); track country.code) {
                                 <label class="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded border border-gray-200 hover:border-blue-400">
                                    <input type="checkbox" [checked]="isSlideCountryChecked(country.code)" (change)="toggleSlideCountry(country.code, $event)" class="rounded text-blue-600">
                                    <span>{{ country.name }}</span>
                                 </label>
                              }
                           </div>
                        </div>

                        <div class="flex justify-end gap-3 pt-4">
                           <button type="button" (click)="showSlideForm.set(false)" class="px-6 py-2 border rounded hover:bg-gray-50">إلغاء</button>
                           <button type="submit" [disabled]="isSubmitting()" class="px-8 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 shadow">
                              {{ isSubmitting() ? 'جاري الحفظ...' : 'حفظ' }}
                           </button>
                        </div>
                     </form>
                  </div>
               }

               <div class="grid grid-cols-1 gap-6">
                  @for (slide of dataService.slides(); track slide.id) {
                     <div class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition group relative">
                        <div class="h-48 bg-gray-100 overflow-hidden relative">
                           <img [src]="slide.image" class="w-full h-full object-cover">
                           <div class="absolute inset-0 bg-black/40 flex flex-col justify-end p-6 text-white">
                              <h3 class="text-2xl font-bold mb-1">{{ slide.title }}</h3>
                              <p class="text-sm opacity-90 line-clamp-1">{{ slide.description }}</p>
                           </div>
                           
                           <!-- Actions Overlay -->
                           <div class="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button (click)="initEditSlide(slide)" class="bg-white text-blue-600 px-3 py-1.5 rounded-lg font-bold hover:bg-blue-50 text-sm shadow">تعديل</button>
                              <button (click)="deleteSlide(slide.id)" class="bg-white text-red-600 px-3 py-1.5 rounded-lg font-bold hover:bg-red-50 text-sm shadow">حذف</button>
                           </div>
                        </div>
                        <div class="p-4 bg-gray-50 flex items-center gap-2">
                           <span class="text-xs font-bold text-gray-500">الدول:</span>
                           @if(slide.countryCodes && slide.countryCodes.length > 0) {
                              <div class="flex gap-1">
                                 @for(code of slide.countryCodes; track code) {
                                    <span class="text-[10px] bg-white border border-gray-200 px-2 py-0.5 rounded uppercase">{{ code }}</span>
                                 }
                              </div>
                           } @else {
                              <span class="text-[10px] text-gray-400">جميع الدول</span>
                           }
                        </div>
                     </div>
                  }
                  @if (dataService.slides().length === 0) {
                     <div class="py-12 text-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400">
                        <p>لا توجد شرائح حالياً.</p>
                     </div>
                  }
               </div>
             </div>
          }

          <!-- ================= BANNERS TAB ================= -->
          @if (activeTab() === 'banners') {
             <div class="animate-fade-in max-w-5xl mx-auto">
               
               <div class="flex justify-between items-center mb-6">
                  <div>
                     <h3 class="text-xl font-bold text-slate-800">إدارة الإعلانات الجانبية (Sidebar)</h3>
                     <p class="text-sm text-slate-500">تحكم في الإعلانات العمودية التي تظهر في الشريط الجانبي للموقع.</p>
                  </div>
                  @if(!showAdForm()) {
                     <button (click)="initCreateAd()" class="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-bold shadow-lg hover:bg-blue-700 transition flex items-center gap-2"><span>+</span> إضافة بنر</button>
                  }
               </div>

               @if(showAdForm()) {
                  <div class="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden mb-8 animate-slide-up">
                     <div class="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                        <h4 class="font-bold text-slate-800 text-lg">{{ isEditingAd() ? 'تعديل البنر' : 'إضافة بنر جديد' }}</h4>
                        <button (click)="showAdForm.set(false)" class="text-slate-400 hover:text-red-500 text-xl">✕</button>
                     </div>
                     <form [formGroup]="adForm" (ngSubmit)="submitAd()" class="p-6 space-y-6">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">نوع الإعلان</label>
                              <select formControlName="type" class="form-select">
                                 <option value="image">صورة برابط (Image)</option>
                                 <option value="html">كود HTML مخصص (AdSense)</option>
                              </select>
                           </div>
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">الترتيب (Order)</label>
                              <input type="number" formControlName="order" class="form-input">
                           </div>
                        </div>

                        @if (adForm.get('type')?.value === 'image') {
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">رابط الصورة (Image URL)</label>
                              <input formControlName="imageUrl" class="form-input dir-ltr">
                           </div>
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">رابط الوجهة (Link URL)</label>
                              <input formControlName="linkUrl" class="form-input dir-ltr">
                           </div>
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">نص بديل (Alt Text)</label>
                              <input formControlName="altText" class="form-input">
                           </div>
                        } @else {
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">كود HTML / AdSense</label>
                              <textarea formControlName="htmlContent" rows="5" class="form-input dir-ltr font-mono text-xs"></textarea>
                           </div>
                        }

                        <div class="bg-slate-50 p-4 rounded-lg border border-slate-200">
                           <label class="block text-sm font-bold text-slate-700 mb-2">الدول المستهدفة (اتركه فارغاً للكل)</label>
                           <div class="flex gap-4 flex-wrap">
                              @for (country of dataService.countries(); track country.code) {
                                 <label class="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded border border-gray-200 hover:border-blue-400">
                                    <input type="checkbox" [checked]="isAdCountryChecked(country.code)" (change)="toggleAdCountry(country.code, $event)" class="rounded text-blue-600">
                                    <span>{{ country.name }}</span>
                                 </label>
                              }
                           </div>
                        </div>

                        <div class="flex items-center gap-2">
                           <input type="checkbox" formControlName="isActive" id="adActive" class="rounded text-blue-600 w-5 h-5">
                           <label for="adActive" class="font-bold text-slate-700">تفعيل الإعلان</label>
                        </div>

                        <div class="flex justify-end gap-3 pt-4">
                           <button type="button" (click)="showAdForm.set(false)" class="px-6 py-2 border rounded hover:bg-gray-50">إلغاء</button>
                           <button type="submit" [disabled]="isSubmitting()" class="px-8 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 shadow">
                              {{ isSubmitting() ? 'جاري الحفظ...' : 'حفظ' }}
                           </button>
                        </div>
                     </form>
                  </div>
               }

               <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  @for (ad of dataService.adBanners(); track ad.id) {
                     <div class="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition group">
                        <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
                           @if (ad.type === 'image') {
                              <img [src]="ad.imageUrl" class="w-full h-full object-cover">
                           } @else {
                              <div class="text-center p-4">
                                 <span class="text-3xl">📄</span>
                                 <p class="text-xs text-gray-500 mt-2 font-mono truncate max-w-[200px]">{{ ad.htmlContent }}</p>
                              </div>
                           }
                           
                           <!-- Overlay Actions -->
                           <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                              <button (click)="initEditAd(ad)" class="bg-white text-blue-600 px-4 py-2 rounded-lg font-bold hover:bg-blue-50">تعديل</button>
                              <button (click)="deleteAd(ad.id)" class="bg-white text-red-600 px-4 py-2 rounded-lg font-bold hover:bg-red-50">حذف</button>
                           </div>
                           
                           <!-- Status Badge -->
                           <div class="absolute top-2 right-2">
                              <span [class]="ad.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'" class="px-2 py-1 rounded text-xs font-bold shadow-sm">
                                 {{ ad.isActive ? 'نشط' : 'معطل' }}
                              </span>
                           </div>
                        </div>
                        
                        <div class="p-4">
                           <div class="flex justify-between items-start mb-2">
                              <span class="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-xs font-bold border border-blue-100">
                                 {{ ad.type === 'image' ? 'صورة' : 'HTML' }}
                              </span>
                              <span class="text-xs text-gray-400">#{{ ad.order }}</span>
                           </div>
                           <p class="text-sm font-bold text-gray-800 truncate">{{ ad.altText || 'إعلان بدون عنوان' }}</p>
                           @if(ad.countryCodes && ad.countryCodes.length > 0) {
                              <div class="flex gap-1 mt-2 flex-wrap">
                                 @for(code of ad.countryCodes; track code) {
                                    <span class="text-[10px] bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded uppercase">{{ code }}</span>
                                 }
                              </div>
                           } @else {
                              <p class="text-[10px] text-gray-400 mt-2">يظهر في جميع الدول</p>
                           }
                        </div>
                     </div>
                  }
                  @if (dataService.adBanners().length === 0) {
                     <div class="col-span-full py-12 text-center border-2 border-dashed border-gray-300 rounded-xl text-gray-400">
                        <p>لا توجد بنرات إعلانية حالياً.</p>
                     </div>
                  }
               </div>
             </div>
          }
          
          <!-- ================= BLOG TAB (NEW) ================= -->
          @if (activeTab() === 'blog') {
             <div class="animate-fade-in space-y-8">
               
               <div class="flex justify-between items-center mb-6">
                  <h3 class="text-xl font-bold text-slate-800 border-r-4 border-purple-600 pr-3">نظام إدارة المحتوى (CMS)</h3>
                  @if(!showBlogPostForm()) {
                     <button (click)="initCreateBlogPost()" class="bg-purple-600 text-white px-5 py-2.5 rounded-lg font-bold shadow-lg hover:bg-purple-700 transition flex items-center gap-2"><span>📝</span> مقال جديد</button>
                  }
               </div>

               @if(showBlogPostForm()) {
                  <div class="bg-white rounded-xl shadow-xl border border-purple-100 overflow-hidden animate-slide-up mb-8">
                     <div class="bg-purple-50 px-6 py-4 border-b border-purple-200 flex justify-between items-center">
                        <h4 class="font-bold text-purple-900 text-lg">{{ isEditingBlogPost() ? 'تعديل المقال' : 'كتابة مقال جديد' }}</h4>
                        <div class="flex gap-2">
                           <button type="button" (click)="cancelBlogPostForm()" class="text-sm text-purple-600 hover:text-purple-800 font-bold px-3 py-1 bg-white rounded border border-purple-200">إلغاء</button>
                           <button form="blogForm" type="submit" [disabled]="isSubmitting()" class="text-sm bg-purple-600 text-white font-bold px-4 py-1 rounded hover:bg-purple-700">
                              {{ isSubmitting() ? 'جاري الحفظ...' : 'حفظ ونشر' }}
                           </button>
                        </div>
                     </div>

                     <form id="blogForm" [formGroup]="blogPostForm" (ngSubmit)="submitBlogPost()" class="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
                        
                        <!-- Main Editor Column (Left/Center) -->
                        <div class="lg:col-span-2 space-y-6">
                           <!-- Title -->
                           <div>
                              <label class="block text-sm font-bold text-slate-700 mb-1">عنوان المقال (H1)</label>
                              <input formControlName="title" class="form-input text-lg font-bold" placeholder="كيف توفر المال في الجمعة البيضاء؟">
                           </div>

                           <!-- Quill Editor -->
                           <div>
                              <div class="flex justify-between items-center mb-1">
                                 <label class="block text-sm font-bold text-slate-700">المحتوى</label>
                                 <button type="button" (click)="insertImageByUrl()" class="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 px-3 py-1 rounded-md font-bold transition flex items-center gap-1">
                                    <span>🔗</span> إدراج صورة برابط (URL)
                                 </button>
                              </div>
                              <div #blogEditorContainer class="bg-white h-[500px]"></div>
                              <p class="text-[10px] text-gray-400 mt-1">💡 لتجنب مشاكل الحجم، استخدم "إدراج صورة برابط" بدلاً من رفع الصور مباشرة.</p>
                           </div>

                           <!-- FAQ Builder -->
                           <div class="bg-slate-50 p-5 rounded-xl border border-slate-200">
                              <div class="flex justify-between items-center mb-4">
                                 <h5 class="font-bold text-slate-800 flex items-center gap-2"><span>❓</span> الأسئلة الشائعة (FAQ Schema)</h5>
                                 <button type="button" (click)="addFaq()" class="text-sm text-blue-600 font-bold hover:bg-blue-100 px-3 py-1 rounded transition">+ سؤال</button>
                              </div>
                              <div formArrayName="faq" class="space-y-4">
                                 @for (faq of faqControls.controls; track $index) {
                                    <div [formGroupName]="$index" class="bg-white p-4 rounded-lg border border-slate-200 relative group">
                                       <button type="button" (click)="removeFaq($index)" class="absolute top-2 left-2 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
                                       <div class="mb-3">
                                          <input formControlName="question" class="form-input text-sm font-bold" placeholder="السؤال...">
                                       </div>
                                       <div>
                                          <textarea formControlName="answer" rows="2" class="form-input text-sm" placeholder="الإجابة..."></textarea>
                                       </div>
                                    </div>
                                 }
                              </div>
                           </div>

                           <!-- SEO Form Component -->
                           <app-admin-seo-form [parentForm]="blogPostForm"></app-admin-seo-form>
                        </div>

                        <!-- Sidebar Settings Column (Right) -->
                        <div class="space-y-6">
                           
                           <!-- Publishing Status -->
                           <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                              <h5 class="font-bold text-slate-800 mb-4 border-b pb-2">النشر</h5>
                              <div class="space-y-4">
                                 <div>
                                    <label class="block text-sm font-bold text-slate-700 mb-1">الحالة</label>
                                    <select formControlName="status" class="form-select">
                                       <option value="draft">مسودة (Draft)</option>
                                       <option value="published">منشور (Published)</option>
                                    </select>
                                 </div>
                                 <div>
                                    <label class="block text-sm font-bold text-slate-700 mb-1">تاريخ النشر</label>
                                    <input type="date" formControlName="date" class="form-input dir-ltr">
                                 </div>
                                 <div>
                                    <label class="block text-sm font-bold text-slate-700 mb-1">الكاتب</label>
                                    <input formControlName="author" class="form-input" placeholder="اسم الكاتب">
                                 </div>
                              </div>
                           </div>

                           <!-- Countries Selection -->
                           <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                              <h5 class="font-bold text-slate-800 mb-4 border-b pb-2">الدول المستهدفة</h5>
                              <p class="text-xs text-gray-500 mb-2">اتركها فارغة لتظهر في جميع الدول.</p>
                              <div class="flex flex-col gap-2">
                                 @for (country of dataService.countries(); track country.code) {
                                    <label class="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                       <input type="checkbox" [checked]="isBlogCountryChecked(country.code)" (change)="toggleBlogCountry(country.code, $event)" class="rounded text-purple-600 focus:ring-purple-500">
                                       <span class="text-sm">{{ country.name }}</span>
                                    </label>
                                 }
                              </div>
                           </div>

                           <!-- Auto-Linking & Relations (NEW) -->
                           <div class="bg-purple-50 p-5 rounded-xl border border-purple-200 shadow-sm">
                              <h5 class="font-bold text-purple-900 mb-4 border-b border-purple-200 pb-2 flex items-center gap-2">
                                 <span>🔗</span> ربط المحتوى
                              </h5>
                              
                              <div class="mb-4">
                                 <label class="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-white transition">
                                    <input type="checkbox" formControlName="autoLink" class="w-5 h-5 text-purple-600 rounded">
                                    <div>
                                       <span class="block text-sm font-bold text-slate-800">تفعيل الربط التلقائي</span>
                                       <span class="block text-xs text-gray-500">تحويل أسماء المتاجر إلى روابط تلقائياً</span>
                                    </div>
                                 </label>
                              </div>

                              <div class="space-y-4">
                                 <div>
                                    <label class="block text-sm font-bold text-slate-700 mb-2">ربط متاجر (Manual Stores)</label>
                                    <p class="text-xs text-gray-500 mb-2">اختر المتاجر لعرضها في "متاجر ذات صلة".</p>
                                    <div class="max-h-32 overflow-y-auto custom-scrollbar border border-purple-100 rounded p-2 bg-white">
                                       @for (store of dataService.stores(); track store.id) {
                                          <label class="flex items-center gap-2 p-1 hover:bg-gray-50 rounded cursor-pointer">
                                             <input type="checkbox" [checked]="isStoreRelated(store.id)" (change)="toggleRelatedStore(store.id, $event)" class="rounded text-purple-600">
                                             <span class="text-xs">{{ store.name }}</span>
                                          </label>
                                       }
                                    </div>
                                 </div>

                                 <!-- Manual Coupon Selection (Simple multi-select simulation) -->
                                 <div>
                                    <label class="block text-sm font-bold text-slate-700 mb-2">تثبيت كوبونات (Pinned)</label>
                                    <p class="text-xs text-gray-500 mb-2">اختر كوبونات محددة لتظهر أولاً.</p>
                                    <div class="max-h-32 overflow-y-auto custom-scrollbar border border-purple-100 rounded p-2 bg-white">
                                       @for (coupon of dataService.coupons(); track coupon.id) {
                                          <label class="flex items-center gap-2 p-1 hover:bg-gray-50 rounded cursor-pointer">
                                             <input type="checkbox" [checked]="isCouponPinned(coupon.id)" (change)="togglePinnedCoupon(coupon.id, $event)" class="rounded text-purple-600">
                                             <span class="text-xs truncate">{{ coupon.title }}</span>
                                          </label>
                                       }
                                    </div>
                                 </div>
                              </div>
                           </div>

                           <!-- Categorization -->
                           <div class="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                              <h5 class="font-bold text-slate-800 mb-4 border-b pb-2">التصنيف</h5>
                              <div class="space-y-4">
                                 <div>
                                    <label class="block text-sm font-bold text-slate-700 mb-1">القسم</label>
                                    <select formControlName="category" class="form-select">
                                       <option value="">اختر القسم...</option>
                                       @for (cat of dataService.categories(); track cat.id) {
                                          <option [value]="cat.slug">{{ cat.name }}</option>
                                       }
                                    </select>
                                 </div>
                                 <div>
                                    <label class="block text-sm font-bold text-slate-700 mb-1">صورة بارزة (URL)</label>
                                    <input formControlName="image" class="form-input dir-ltr" placeholder="https://...">
                                 </div>
                                 <div>
                                    <label class="block text-sm font-bold text-slate-700 mb-1">وسوم (Tags)</label>
                                    <input #tagInput (keyup.enter)="addTag(tagInput.value); tagInput.value=''" class="form-input" placeholder="اضغط Enter للإضافة">
                                    <div class="flex flex-wrap gap-2 mt-2">
                                       @for (tag of tags(); track tag) {
                                          <span class="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs flex items-center gap-1">
                                             {{ tag }}
                                             <button type="button" (click)="removeTag(tag)" class="text-red-500 font-bold hover:text-red-700">×</button>
                                          </span>
                                       }
                                    </div>
                                 </div>
                              </div>
                           </div>

                        </div>
                     </form>
                  </div>
               }

               <!-- Blog Posts List -->
               <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  @for (post of dataService.blogPosts(); track post.id) {
                     <div class="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all group overflow-hidden flex flex-col">
                        <div class="h-40 overflow-hidden relative">
                           <img [src]="post.image" class="w-full h-full object-cover">
                           <div class="absolute top-2 right-2 flex gap-1">
                              <span [class]="post.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'" class="px-2 py-1 rounded-full text-xs font-bold shadow-sm">
                                 {{ post.status === 'published' ? 'منشور' : 'مسودة' }}
                              </span>
                           </div>
                        </div>
                        <div class="p-5 flex-1 flex flex-col">
                           <h3 class="font-bold text-lg text-slate-800 mb-2 line-clamp-2">{{ post.title }}</h3>
                           <p class="text-sm text-gray-500 mb-4 line-clamp-3">{{ post.excerpt }}</p>
                           <div class="mt-auto flex justify-between items-center pt-4 border-t border-gray-50">
                              <div class="text-xs text-gray-400">{{ post.date }}</div>
                              <div class="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                 <button (click)="initEditBlogPost(post)" class="bg-blue-50 text-blue-600 p-2 rounded hover:bg-blue-100">✏️</button>
                                 <button (click)="deleteBlogPost(post.id)" class="bg-red-50 text-red-600 p-2 rounded hover:bg-red-100">🗑️</button>
                              </div>
                           </div>
                        </div>
                     </div>
                  }
               </div>

             </div>
          }
          
          <!-- ... rules, tracking, social tabs ... -->
          <!-- ================= RULES ENGINE TAB ================= -->
          @if (activeTab() === 'rules') {
             <div class="animate-fade-in">
                <div class="flex justify-between items-center mb-6">
                   <div>
                      <h3 class="text-xl font-bold text-slate-800">محرك القواعد (Rule Engine)</h3>
                      <p class="text-sm text-slate-500">تحكم في سلوك الموقع، الكوبونات، والسيو بشكل ديناميكي.</p>
                   </div>
                   <div class="flex gap-3">
                      <button (click)="resetRules()" [disabled]="isSubmitting()" class="bg-gray-200 text-gray-700 px-4 py-2.5 rounded-lg font-bold hover:bg-gray-300 transition flex items-center gap-2">
                         <span>🔄</span> استعادة الافتراضي
                      </button>
                      @if(!showRuleForm()) {
                         <button (click)="initCreateRule()" class="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition flex items-center gap-2"><span>+</span> قاعدة جديدة</button>
                      }
                   </div>
                </div>
                <!-- ... rest of rules tab ... -->
                @if(showRuleForm()) {
                   <div class="bg-white rounded-xl shadow-xl border border-indigo-100 overflow-hidden animate-slide-up mb-8">
                      <div class="bg-indigo-50 px-6 py-4 border-b border-indigo-100 flex justify-between items-center">
                         <h4 class="font-bold text-indigo-900 text-lg">{{ isEditingRule() ? 'تعديل القاعدة' : 'إنشاء قاعدة جديدة' }}</h4>
                         <button (click)="showRuleForm.set(false)" class="text-indigo-400 hover:text-red-500 transition">✕</button>
                      </div>
                      
                      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
                         <!-- Rule Form -->
                         <form [formGroup]="ruleForm" (ngSubmit)="submitRule()" class="space-y-6">
                            <!-- Basics -->
                            <div class="space-y-4">
                               <div>
                                  <label class="block text-sm font-bold text-slate-700 mb-1">اسم القاعدة</label>
                                  <input formControlName="name" class="form-input" placeholder="مثال: إخفاء الكوبونات المنتهية">
                               </div>
                               <div class="grid grid-cols-2 gap-4">
                                 <div>
                                    <label class="block text-sm font-bold text-slate-700 mb-1">النطاق (Scope)</label>
                                    <select formControlName="scope" class="form-select">
                                       <option value="global">عالمي (Global)</option>
                                       <option value="country">دولة محددة</option>
                                       <option value="store">متجر محدد</option>
                                    </select>
                                 </div>
                                 <div>
                                    <label class="block text-sm font-bold text-slate-700 mb-1">الأولوية (Priority)</label>
                                    <input type="number" formControlName="priority" class="form-input" placeholder="10">
                                    <p class="text-[10px] text-gray-500 mt-1">الأرقام الأعلى تنفذ أخيراً (تغطي القواعد السابقة).</p>
                                 </div>
                               </div>
                            </div>
                            
                            <!-- Conditions -->
                            <div class="bg-slate-50 p-5 rounded-xl border border-slate-200">
                               <div class="flex justify-between items-center mb-4">
                                  <h5 class="font-bold text-slate-800 flex items-center gap-2"><span class="bg-blue-600 text-white text-xs px-2 py-0.5 rounded">IF</span> الشروط</h5>
                                  <button type="button" (click)="addCondition()" class="text-sm text-blue-600 font-bold hover:bg-blue-100 px-3 py-1 rounded transition">+ شرط</button>
                               </div>
                               
                               <div formArrayName="conditions" class="space-y-3">
                                  @for (ctrl of ruleConditions.controls; track $index) {
                                     <div [formGroupName]="$index" class="flex flex-col gap-2 bg-white p-3 rounded border shadow-sm relative">
                                        <button type="button" (click)="removeCondition($index)" class="absolute top-2 left-2 text-red-400 hover:text-red-600">✕</button>
                                        <div class="flex gap-2">
                                          <select formControlName="field" class="form-select w-1/2 text-xs">
                                             <option value="country">الدولة</option>
                                             <option value="storeId">المتجر</option>
                                             <option value="status">الحالة</option>
                                             <option value="type">النوع</option>
                                             <option value="category">التصنيف</option>
                                             <option value="views">المشاهدات (Views)</option>
                                             <option value="clicks">النقرات (Clicks)</option>
                                             <option value="storeOffersCount">عدد عروض المتجر</option>
                                             <option value="affiliateStatus">حالة الرابط</option>
                                          </select>
                                          <select formControlName="operator" class="form-select w-1/2 text-xs">
                                             <option value="eq">يساوي (=)</option>
                                             <option value="neq">لا يساوي (!=)</option>
                                             <option value="contains">يحتوي</option>
                                             <option value="gt">أكبر من (&gt;)</option>
                                             <option value="lt">أصغر من (&lt;)</option>
                                          </select>
                                        </div>
                                        <input formControlName="value" class="form-input text-sm" placeholder="القيمة (نص أو رقم)...">
                                     </div>
                                  }
                               </div>
                            </div>

                            <!-- Actions -->
                            <div class="bg-green-50 p-5 rounded-xl border border-green-200">
                               <div class="flex justify-between items-center mb-4">
                                  <h5 class="font-bold text-slate-800 flex items-center gap-2"><span class="bg-green-600 text-white text-xs px-2 py-0.5 rounded">THEN</span> الإجراءات</h5>
                                  <button type="button" (click)="addAction()" class="text-sm text-green-600 font-bold hover:bg-green-100 px-3 py-1 rounded transition">+ إجراء</button>
                               </div>
                               
                               <div formArrayName="actions" class="space-y-3">
                                  @for (ctrl of ruleActions.controls; track $index) {
                                     <div [formGroupName]="$index" class="flex gap-2 items-center bg-white p-3 rounded border shadow-sm relative">
                                        <button type="button" (click)="removeAction($index)" class="absolute top-2 left-2 text-red-400 hover:text-red-600">✕</button>
                                        <select formControlName="type" class="form-select w-1/3 text-xs">
                                           <option value="visible">الظهور</option>
                                           <option value="featured">مميز</option>
                                           <option value="suppressSchema">تعطيل السكيما</option>
                                           <option value="badge">شارة نصية (Badge)</option>
                                        </select>
                                        
                                        <!-- Dynamic Value Input based on Type -->
                                        @if (ctrl.get('type')?.value === 'badge') {
                                           <input formControlName="value" class="form-input w-2/3 text-xs" placeholder="نص الشارة...">
                                        } @else {
                                           <select formControlName="value" class="form-select w-2/3 text-xs">
                                              <option [ngValue]="true">نعم (True)</option>
                                              <option [ngValue]="false">لا (False)</option>
                                           </select>
                                        }
                                     </div>
                                  }
                               </div>
                            </div>

                            <div class="flex justify-end gap-3 pt-4 border-t border-gray-100">
                               <button type="button" (click)="showRuleForm.set(false)" class="px-6 py-2 rounded-lg border border-slate-300 font-bold hover:bg-slate-50">إلغاء</button>
                               <button type="submit" [disabled]="isSubmitting()" class="px-8 py-2 rounded-lg bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-md">
                                  {{ isSubmitting() ? 'جاري الحفظ...' : 'حفظ القاعدة' }}
                               </button>
                            </div>
                         </form>

                         <!-- Live Preview -->
                         <div class="bg-gray-50 rounded-xl p-5 border border-gray-200 h-fit">
                            <h5 class="font-bold text-gray-800 mb-4 flex items-center gap-2">
                               <span>👁️</span> معاينة القاعدة (Live Preview)
                            </h5>
                            
                            <div class="text-sm text-gray-500 mb-4 bg-white p-3 rounded border">
                               سيتم تطبيق هذه القاعدة على:
                               <strong class="text-gray-900">{{ previewCoupons().length }} كوبون</strong>
                            </div>

                            <div class="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
                               @for (coupon of previewCoupons(); track coupon.id) {
                                  <div class="bg-white p-3 rounded border border-gray-100 shadow-sm flex items-start gap-3">
                                     <div class="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-lg">🎟️</div>
                                     <div class="flex-1 min-w-0">
                                        <p class="font-bold text-gray-800 text-sm truncate">{{ coupon.title }}</p>
                                        <p class="text-xs text-gray-500">{{ getStoreName(coupon.storeId) }}</p>
                                        
                                        <!-- Simulated Actions -->
                                        <div class="mt-2 flex flex-wrap gap-1">
                                           @for (action of ruleActions.value; track $index) {
                                              <span class="text-[10px] px-2 py-0.5 rounded border"
                                                    [class.bg-green-50]="action.value === true" 
                                                    [class.text-green-700]="action.value === true"
                                                    [class.bg-red-50]="action.value === false" 
                                                    [class.text-red-700]="action.value === false"
                                                    [class.bg-blue-50]="action.type === 'badge'"
                                                    [class.text-blue-700]="action.type === 'badge'">
                                                 {{ action.type }}: {{ action.value }}
                                              </span>
                                           }
                                        </div>
                                     </div>
                                  </div>
                               }
                               @if (previewCoupons().length === 0) {
                                  <p class="text-center text-gray-400 text-sm py-4">لا توجد كوبونات تطابق الشروط الحالية.</p>
                               }
                            </div>
                         </div>
                      </div>
                   </div>
                }

                <!-- Rules List -->
                <div class="grid gap-4">
                   @for (rule of dataService.rules(); track rule.id) {
                      <div class="bg-white rounded-xl border border-slate-200 p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                         <!-- Scope & Priority Badge -->
                         <div class="absolute left-0 top-0 flex">
                            <span class="bg-slate-100 text-slate-500 text-[10px] px-2 py-1 rounded-br border-r border-b font-mono">P: {{ rule.priority }}</span>
                            <span class="bg-blue-50 text-blue-600 text-[10px] px-2 py-1 rounded-br border-b font-bold uppercase">{{ rule.scope }}</span>
                         </div>

                         <div class="flex-1 pt-4 md:pt-0">
                            <h4 class="font-bold text-slate-800 text-lg flex items-center gap-2">
                               {{ rule.name }}
                               @if(!rule.isActive) { <span class="bg-red-100 text-red-600 text-xs px-2 py-1 rounded">معطل</span> }
                            </h4>
                            <div class="text-sm text-slate-500 mt-2 flex flex-wrap gap-2">
                               <span class="font-bold text-slate-700">IF:</span>
                               @for (cond of rule.conditions; track $index) {
                                  <span class="bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-100 text-xs">{{ cond.field }} {{ cond.operator }} {{ cond.value }}</span>
                               }
                               <span class="font-bold text-slate-700 ml-2">THEN:</span>
                               @for (act of rule.actions; track $index) {
                                  <span class="bg-green-50 text-green-700 px-2 py-0.5 rounded border border-green-100 text-xs">{{ act.type }} = {{ act.value }}</span>
                               }
                            </div>
                         </div>

                         <div class="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button (click)="initEditRule(rule)" class="bg-white border border-slate-200 hover:border-blue-500 text-blue-600 px-4 py-2 rounded-lg font-bold transition">تعديل</button>
                            <button (click)="deleteRule(rule.id)" class="bg-white border border-slate-200 hover:border-red-500 text-red-600 px-4 py-2 rounded-lg font-bold transition">حذف</button>
                         </div>
                      </div>
                   }
                   @if (dataService.rules().length === 0) {
                      <div class="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300 text-slate-400">
                         <div class="text-4xl mb-2">⚡</div>
                         <p>لا توجد قواعد مضافة.</p>
                      </div>
                   }
                </div>
             </div>
          }

          <!-- ... tracking, social tabs ... -->
          @if (activeTab() === 'tracking') {
             <div class="animate-fade-in max-w-4xl mx-auto">
               <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                 <div class="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 class="font-bold text-lg text-slate-800">إعدادات التتبع والتحليلات</h3>
                 </div>
                 <form [formGroup]="trackingForm" (ngSubmit)="saveTrackingSettings()" class="p-8 space-y-8">
                   <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                         <label class="block text-sm font-bold mb-2">Google Analytics 4 (ID)</label>
                         <input formControlName="ga4MeasurementId" class="form-input dir-ltr" placeholder="G-XXXXXXXXXX">
                      </div>
                      <div>
                         <label class="block text-sm font-bold mb-2">Google Ads (ID)</label>
                         <input formControlName="googleAdsConversionId" class="form-input dir-ltr" placeholder="AW-XXXXXXXXXX">
                      </div>
                      <div>
                         <label class="block text-sm font-bold mb-2">Meta Pixel (ID)</label>
                         <input formControlName="metaPixelId" class="form-input dir-ltr" placeholder="123456789012345">
                      </div>
                      <div>
                         <label class="block text-sm font-bold mb-2">TikTok Pixel (ID)</label>
                         <input formControlName="tiktokPixelId" class="form-input dir-ltr" placeholder="XXXXXXXXXXXXXXXXXXXX">
                      </div>
                   </div>
                   
                   <div class="pt-4 flex justify-end">
                     <button type="submit" [disabled]="isSubmitting()" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-8 rounded-lg">حفظ</button>
                   </div>
                 </form>
               </div>
             </div>
          }

          <!-- ================= SOCIAL TAB ================= -->
          @if (activeTab() === 'social') {
             <div class="animate-fade-in max-w-4xl mx-auto">
               <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                 <div class="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 class="font-bold text-lg text-slate-800">روابط التواصل الاجتماعي</h3>
                 </div>
                 <form [formGroup]="socialForm" (ngSubmit)="saveSocialSettings()" class="p-8 space-y-6">
                    <div class="grid grid-cols-1 gap-4">
                       <div class="flex items-center gap-3">
                          <span class="w-8 text-center text-xl">📘</span>
                          <input formControlName="facebook" class="form-input dir-ltr" placeholder="Facebook URL">
                       </div>
                       <div class="flex items-center gap-3">
                          <span class="w-8 text-center text-xl">📷</span>
                          <input formControlName="instagram" class="form-input dir-ltr" placeholder="Instagram URL">
                       </div>
                       <div class="flex items-center gap-3">
                          <span class="w-8 text-center text-xl">🐦</span>
                          <input formControlName="twitter" class="form-input dir-ltr" placeholder="X (Twitter) URL">
                       </div>
                       <div class="flex items-center gap-3">
                          <span class="w-8 text-center text-xl">📺</span>
                          <input formControlName="youtube" class="form-input dir-ltr" placeholder="YouTube URL">
                       </div>
                       <div class="flex items-center gap-3">
                          <span class="w-8 text-center text-xl">🎵</span>
                          <input formControlName="tiktok" class="form-input dir-ltr" placeholder="TikTok URL">
                       </div>
                       <div class="flex items-center gap-3">
                          <span class="w-8 text-center text-xl">👻</span>
                          <input formControlName="snapchat" class="form-input dir-ltr" placeholder="Snapchat URL">
                       </div>
                       <div class="flex items-center gap-3 border-t pt-4 mt-2">
                          <span class="w-8 text-center text-xl font-bold text-blue-900">U</span>
                          <input formControlName="upscrolled" class="form-input dir-ltr" placeholder="Upscrolled Brand Link">
                       </div>
                    </div>
                    <div class="pt-4 flex justify-end">
                       <button type="submit" [disabled]="isSubmitting()" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-8 rounded-lg">حفظ التغييرات</button>
                    </div>
                 </form>
               </div>
             </div>
          }
          
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .dir-ltr { direction: ltr; }
    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 20px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #94a3b8; }
    .form-input { @apply w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 outline-none transition-all placeholder:text-slate-400; }
    .form-select { @apply w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 outline-none transition-all appearance-none cursor-pointer; }
    .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
    .animate-slide-up { animation: slideUp 0.3s ease-out forwards; }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class AdminComponent {
  dataService = inject(DataService);
  toast = inject(ToastService);
  authService = inject(AuthService);
  private fb: FormBuilder = inject(FormBuilder);
  
  @ViewChild('editorContainer') editorContainer!: ElementRef;
  @ViewChild('blogEditorContainer') blogEditorContainer!: ElementRef;
  quillInstance: any;
  blogQuillInstance: any;

  activeTab = signal<'dashboard' | 'stores' | 'coupons' | 'categories' | 'rules' | 'tracking' | 'banners' | 'sliders' | 'social' | 'blog'>('dashboard');
  isSubmitting = signal(false);
  todayDate = new Date();

  // --- Forms ---
  trackingForm = this.fb.group({
    ga4MeasurementId: [''],
    googleAdsConversionId: [''],
    metaPixelId: [''],
    tiktokPixelId: [''],
    enableGA4: [true],
    enableGoogleAds: [true],
    enableMeta: [true],
    enableTikTok: [true]
  });

  socialForm = this.fb.group({
    facebook: [''], twitter: [''], instagram: [''], youtube: [''], tiktok: [''], snapchat: [''], upscrolled: ['']
  });

  categoryForm = this.fb.group({ name: ['', Validators.required], slug: ['', Validators.required], icon: [''] });
  slideForm = this.fb.group({ title: [''], image: ['', Validators.required], description: [''], linkUrl: [''], countryCodes: [[] as string[]] });
  adForm = this.fb.group({ type: ['image'], imageUrl: [''], htmlContent: [''], linkUrl: [''], altText: [''], isActive: [true], order: [0], countryCodes: [[] as string[]] });
  
  storeForm = this.fb.group({
    name: ['', Validators.required], logoUrl: [''], storeUrl: [''], description: [''], longDescription: [''], category: [''],
    shippingInfo: [''], returnPolicy: [''], countryCodes: [[] as string[]], isActive: [true],
    seo: this.fb.group({ metaTitle: [''], metaDescription: [''], ogTitle: [''], ogDescription: [''], ogImage: [''], slug: [''] })
  });

  couponForm = this.fb.group({
    storeId: ['', Validators.required], title: ['', Validators.required], code: [''], discountValue: [''], description: [''],
    expiryDate: [''], affiliateLink: [''], isVerified: [false], isExclusive: [false], isActive: [true],
    countryCodes: [[] as string[]], categories: [[] as string[]]
  });

  // Rule Engine Form
  ruleForm = this.fb.group({
     name: ['', Validators.required],
     scope: ['global', Validators.required],
     priority: [10, Validators.required],
     isActive: [true],
     conditions: this.fb.array([]),
     actions: this.fb.array([])
  });

  // --- BLOG POST FORM ---
  blogPostForm = this.fb.group({
    title: ['', Validators.required],
    slug: [''],
    image: [''],
    excerpt: [''],
    content: [''],
    date: [new Date().toISOString().split('T')[0]],
    author: ['فريق التحرير'],
    status: ['draft'],
    category: [''],
    countryCodes: [[] as string[]], // Initialized as empty array
    tags: [[] as string[]],
    
    // Auto-Linking Config
    autoLink: [true],
    manualStoreIds: [[] as string[]],
    manualCouponIds: [[] as string[]],
    
    faq: this.fb.array([]),
    seo: this.fb.group({ 
       metaTitle: [''], metaDescription: [''], ogTitle: [''], ogDescription: [''], ogImage: [''], slug: [''],
       canonicalUrl: [''], noIndex: [false]
    })
  });

  // Signals for multi-value blog fields
  tags = signal<string[]>([]);
  
  // --- State Signals ---
  showCategoryForm = signal(false); isEditingCategory = signal(false); editingCategoryId = signal<string|null>(null);
  showStoreForm = signal(false); isEditingStore = signal(false); editingStoreId = signal<string|null>(null); storeSearchQuery = signal('');
  showCouponForm = signal(false); isEditingCoupon = signal(false); editingCouponId = signal<string|null>(null); couponSearchQuery = signal('');
  showSlideForm = signal(false); isEditingSlide = signal(false); editingSlideId = signal<string|null>(null);
  showAdForm = signal(false); isEditingAd = signal(false); editingAdId = signal<string|null>(null);
  
  // Rule State
  showRuleForm = signal(false);
  isEditingRule = signal(false);
  editingRuleId = signal<string|null>(null);
  
  // Blog State
  showBlogPostForm = signal(false); isEditingBlogPost = signal(false); editingBlogPostId = signal<string|null>(null);

  constructor() {
    effect(() => {
       const trackConfig = this.dataService.trackingConfig();
       if (trackConfig) this.trackingForm.patchValue(trackConfig, { emitEvent: false });
       const socialConfig = this.dataService.socialConfig();
       if (socialConfig) this.socialForm.patchValue(socialConfig, { emitEvent: false });
    });
    this.categoryForm.get('name')?.valueChanges.subscribe(n => { if(n && !this.isEditingCategory()) this.categoryForm.patchValue({slug: this.generateSlug(n)}); });
    this.storeForm.get('name')?.valueChanges.subscribe(n => { if(n && !this.isEditingStore()) this.storeForm.get('seo.slug')?.setValue(this.generateSlug(n)); });
    
    // Slug Auto-generation logic for Blog
    this.blogPostForm.get('title')?.valueChanges.subscribe(n => { 
       if(n && !this.isEditingBlogPost()) {
          const slug = this.generateSlug(n);
          this.blogPostForm.patchValue({slug: slug}, { emitEvent: false });
          this.blogPostForm.get('seo.slug')?.setValue(slug, { emitEvent: false });
       }
    });
  }
  
  switchTab(tab: any) { 
     this.activeTab.set(tab); 
     if (tab === 'blog' && this.showBlogPostForm()) setTimeout(() => this.initBlogQuill(), 100);
  }
  getTabClass(tabName: string) {
      const base = "flex items-center gap-3 w-full px-3 py-2.5 rounded-lg transition-all duration-200 group relative overflow-hidden";
      return this.activeTab() === tabName ? `${base} bg-blue-50 text-blue-700 shadow-sm border border-blue-100` : `${base} text-slate-600 hover:bg-slate-50`;
  }
  getPageTitle() {
      switch(this.activeTab()) {
          case 'dashboard': return 'لوحة القيادة';
          case 'stores': return 'إدارة المتاجر';
          case 'coupons': return 'إدارة الكوبونات والعروض';
          case 'categories': return 'التصنيفات';
          case 'banners': return 'الإعلانات الجانبية';
          case 'sliders': return 'سلايدر الرئيسية';
          case 'rules': return 'محرك القواعد (Rule Engine)';
          case 'tracking': return 'أكواد التتبع';
          case 'social': return 'روابط التواصل الاجتماعي';
          case 'blog': return 'إدارة المدونة';
          default: return '';
      }
  }

  // --- Rule Engine Logic ---
  get ruleConditions() { return this.ruleForm.get('conditions') as FormArray; }
  get ruleActions() { return this.ruleForm.get('actions') as FormArray; }

  previewCoupons = computed(() => {
    if (!this.showRuleForm()) return [];
    const formVal = this.ruleForm.value as Partial<Rule>;
    if (!formVal.conditions || formVal.conditions.length === 0) return [];

    const tempRule: Rule = {
       id: 'preview',
       name: formVal.name || 'Preview',
       scope: (formVal.scope || 'global') as any,
       priority: formVal.priority || 0,
       isActive: true,
       conditions: formVal.conditions as RuleCondition[],
       actions: formVal.actions as RuleAction[]
    };
    const contextCountry = 'sa'; 
    const storeCounts = new Map<string, number>();
    this.dataService.coupons().forEach(c => storeCounts.set(c.storeId, (storeCounts.get(c.storeId) || 0) + 1));

    return this.dataService.coupons()
        .filter(c => this.dataService.evaluateRule(tempRule, c, contextCountry, { storeCounts }))
        .slice(0, 10);
  });

  initCreateRule() {
     this.ruleForm.reset({ name: '', scope: 'global', priority: 10, isActive: true });
     this.ruleConditions.clear();
     this.ruleActions.clear();
     this.addCondition();
     this.addAction();
     this.isEditingRule.set(false);
     this.showRuleForm.set(true);
  }

  initEditRule(rule: Rule) {
     this.ruleForm.reset({ name: rule.name, scope: rule.scope || 'global', priority: rule.priority, isActive: rule.isActive });
     this.ruleConditions.clear();
     this.ruleActions.clear();
     rule.conditions.forEach(c => this.addCondition(c));
     rule.actions.forEach(a => this.addAction(a));
     this.editingRuleId.set(rule.id);
     this.isEditingRule.set(true);
     this.showRuleForm.set(true);
  }

  addCondition(data?: RuleCondition) {
     this.ruleConditions.push(this.fb.group({
        field: [data?.field || 'status', Validators.required],
        operator: [data?.operator || 'eq', Validators.required],
        value: [data?.value || '', Validators.required]
     }));
  }

  addAction(data?: RuleAction) {
     this.ruleActions.push(this.fb.group({
        type: [data?.type || 'visible', Validators.required],
        value: [data?.value !== undefined ? data.value : true, Validators.required]
     }));
  }

  removeCondition(i: number) { this.ruleConditions.removeAt(i); }
  removeAction(i: number) { this.ruleActions.removeAt(i); }

  async submitRule() {
     if (this.ruleForm.invalid) return;
     this.isSubmitting.set(true);
     try {
        const data = this.ruleForm.value as any;
        if (this.isEditingRule() && this.editingRuleId()) {
           await this.dataService.updateRule(this.editingRuleId()!, data);
        } else {
           await this.dataService.addRule(data);
        }
        this.toast.show('تم حفظ القاعدة بنجاح', 'success');
        this.showRuleForm.set(false);
     } catch(e) { this.toast.show('خطأ في الحفظ', 'error'); } 
     finally { this.isSubmitting.set(false); }
  }

  async deleteRule(id: string) { if(confirm('هل أنت متأكد من حذف هذه القاعدة؟')) await this.dataService.deleteRule(id); }
  
  async resetRules() {
     if(confirm('سيتم إضافة القواعد الافتراضية. هل أنت متأكد؟')) {
        this.isSubmitting.set(true);
        try { await this.dataService.restoreDefaultRules(); this.toast.show('تم استعادة القواعد', 'success'); } catch(e) { this.toast.show('خطأ', 'error'); } finally { this.isSubmitting.set(false); }
     }
  }

  // --- BLOG LOGIC ---
  get faqControls() { return this.blogPostForm.get('faq') as FormArray; }

  addFaq(data?: FAQItem) {
     this.faqControls.push(this.fb.group({
        question: [data?.question || '', Validators.required],
        answer: [data?.answer || '', Validators.required]
     }));
  }
  removeFaq(index: number) { this.faqControls.removeAt(index); }

  initCreateBlogPost() {
     // Ensure arrays are initialized as empty arrays []
     this.blogPostForm.reset({ 
        status: 'draft', 
        date: new Date().toISOString().split('T')[0], 
        author: 'فريق التحرير', 
        faq: [], 
        tags: [], 
        manualStoreIds: [], 
        manualCouponIds: [], 
        autoLink: true, 
        countryCodes: [] 
     });
     this.tags.set([]);
     this.faqControls.clear();
     this.isEditingBlogPost.set(false);
     this.showBlogPostForm.set(true);
     this.blogQuillInstance = null;
     setTimeout(() => this.initBlogQuill(), 100);
  }

  initEditBlogPost(post: BlogPost) {
     this.blogPostForm.patchValue({ ...post, seo: { ...post.seo, slug: post.slug } });
     this.tags.set(post.tags || []);
     this.faqControls.clear();
     if(post.faq) post.faq.forEach(f => this.addFaq(f));
     this.editingBlogPostId.set(post.id);
     this.isEditingBlogPost.set(true);
     this.showBlogPostForm.set(true);
     this.blogQuillInstance = null;
     setTimeout(() => this.initBlogQuill(), 100);
  }

  cancelBlogPostForm() { this.showBlogPostForm.set(false); this.blogQuillInstance = null; }

  initBlogQuill(retry=0) {
    if (typeof Quill === 'undefined') { if (retry < 10) setTimeout(() => this.initBlogQuill(retry+1), 200); return; }
    if (!this.blogEditorContainer?.nativeElement) return;
    if (this.blogQuillInstance && !this.blogEditorContainer.nativeElement.querySelector('.ql-editor')) this.blogQuillInstance = null;
    if (this.blogQuillInstance) return;
    try {
        this.blogQuillInstance = new Quill(this.blogEditorContainer.nativeElement, { 
           theme: 'snow', 
           modules: { toolbar: [[{ header: [1, 2, 3, 4, false] }], ['bold', 'italic', 'underline', 'strike', 'blockquote'], [{ 'list': 'ordered'}, { 'list': 'bullet' }], [{ 'direction': 'rtl' }, { 'align': [] }], ['link', 'image', 'video'], ['clean']] },
           placeholder: 'اكتب محتوى المقال هنا...'
        });
        const val = this.blogPostForm.get('content')?.value || '';
        if (val) this.blogQuillInstance.root.innerHTML = val;
        this.blogQuillInstance.on('text-change', () => { this.blogPostForm.patchValue({ content: this.blogQuillInstance.root.innerHTML }, { emitEvent: false }); });
    } catch(e) { console.error('Quill Error', e); }
  }

  insertImageByUrl() {
     if (!this.blogQuillInstance) return;
     const url = prompt('أدخل رابط الصورة (URL):', 'https://');
     if (url && url.trim() && url !== 'https://') {
        const range = this.blogQuillInstance.getSelection(true);
        const index = range ? range.index : this.blogQuillInstance.getLength();
        this.blogQuillInstance.insertEmbed(index, 'image', url);
        this.blogQuillInstance.setSelection(index + 1);
     }
  }

  addTag(tag: string) { const t = tag.trim(); if (t && !this.tags().includes(t)) { this.tags.update(tags => [...tags, t]); this.blogPostForm.patchValue({ tags: this.tags() }); } }
  removeTag(tag: string) { this.tags.update(tags => tags.filter(t => t !== tag)); this.blogPostForm.patchValue({ tags: this.tags() }); }

  isStoreRelated(storeId: string): boolean { return (this.blogPostForm.get('manualStoreIds')?.value || []).includes(storeId); }
  toggleRelatedStore(storeId: string, event: any) {
     const current = this.blogPostForm.get('manualStoreIds')?.value || [];
     if (event.target.checked) this.blogPostForm.patchValue({ manualStoreIds: [...current, storeId] });
     else this.blogPostForm.patchValue({ manualStoreIds: current.filter((id: string) => id !== storeId) });
  }

  // Pinned Coupon Logic
  isCouponPinned(couponId: string): boolean { return (this.blogPostForm.get('manualCouponIds')?.value || []).includes(couponId); }
  togglePinnedCoupon(couponId: string, event: any) {
     const current = this.blogPostForm.get('manualCouponIds')?.value || [];
     if (event.target.checked) this.blogPostForm.patchValue({ manualCouponIds: [...current, couponId] });
     else this.blogPostForm.patchValue({ manualCouponIds: current.filter((id: string) => id !== couponId) });
  }

  // --- Blog Country Logic ---
  isBlogCountryChecked(code: string): boolean { 
     return (this.blogPostForm.get('countryCodes')?.value || []).includes(code); 
  }
  toggleBlogCountry(code: string, event: any) {
     const current = this.blogPostForm.get('countryCodes')?.value || [];
     if (event.target.checked) this.blogPostForm.patchValue({ countryCodes: [...current, code] });
     else this.blogPostForm.patchValue({ countryCodes: current.filter((c: string) => c !== code) });
  }

  async submitBlogPost() {
     if (this.blogPostForm.invalid) return;
     this.isSubmitting.set(true);
     try {
        // Use getRawValue to ensure we get all fields, including those that might be manipulated directly via patchValue
        let formData = this.blogPostForm.getRawValue();
        
        if (!formData.excerpt && formData.content) {
           const tempDiv = document.createElement('div');
           tempDiv.innerHTML = formData.content;
           formData.excerpt = tempDiv.textContent?.substring(0, 160) + '...' || '';
        }
        
        const finalSlug = formData.seo?.slug || this.generateSlug(formData.title);
        
        // Sanitize data specifically for Firestore (no undefined values)
        // Ensure arrays are arrays and strings are strings or null
        const data: any = { 
            title: formData.title,
            slug: finalSlug,
            image: formData.image || '',
            excerpt: formData.excerpt || '',
            content: formData.content || '',
            date: formData.date || new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString(),
            author: formData.author || 'Editor',
            status: formData.status || 'draft',
            category: formData.category || '',
            
            // Critical Array Fields - Ensure they are arrays
            countryCodes: Array.isArray(formData.countryCodes) ? formData.countryCodes : [],
            tags: Array.isArray(formData.tags) ? formData.tags : [],
            manualStoreIds: Array.isArray(formData.manualStoreIds) ? formData.manualStoreIds : [],
            manualCouponIds: Array.isArray(formData.manualCouponIds) ? formData.manualCouponIds : [],
            
            autoLink: formData.autoLink === true, // Ensure boolean
            
            faq: formData.faq || [],
            seo: { 
               metaTitle: formData.seo?.metaTitle || '', 
               metaDescription: formData.seo?.metaDescription || '', 
               ogTitle: formData.seo?.ogTitle || '', 
               ogDescription: formData.seo?.ogDescription || '', 
               ogImage: formData.seo?.ogImage || '', 
               slug: finalSlug,
               canonicalUrl: formData.seo?.canonicalUrl || '', 
               noIndex: formData.seo?.noIndex || false
            }
        };

        // --- SIZE CHECK ---
        const jsonString = JSON.stringify(data);
        const byteSize = new Blob([jsonString]).size;
        
        // Firestore limit is 1 MiB (1,048,576 bytes)
        // Check if size exceeds approx 1040000 bytes (to be safe for overhead)
        if (byteSize > 1040000) {
            throw new Error(`المحتوى كبير جداً (${(byteSize / 1024 / 1024).toFixed(2)} MB). الحد الأقصى هو 1 MB. يرجى تقليل حجم الصور أو استخدام روابط صور خارجية بدلاً من النسخ واللصق.`);
        }

        if (this.isEditingBlogPost() && this.editingBlogPostId()) await this.dataService.updateBlogPost(this.editingBlogPostId()!, data);
        else await this.dataService.addBlogPost(data);
        
        this.toast.show('تم حفظ المقال بنجاح', 'success');
        this.showBlogPostForm.set(false);
     } catch(e: any) { 
        console.error('Error Saving Blog Post:', e); 
        this.toast.show(e.message || 'خطأ في الحفظ - يرجى التحقق من وحدة التحكم (Console)', 'error'); 
     } finally { 
        this.isSubmitting.set(false); 
     }
  }

  async deleteBlogPost(id: string) { if(confirm('حذف المقال؟')) await this.dataService.deleteBlogPost(id); }

  // --- Computed ---
  totalUsage = computed(() => this.dataService.coupons().reduce((acc, curr) => acc + curr.usedCount + (curr.viewCount || 0), 0));
  filteredStores = computed(() => { const q = this.storeSearchQuery().toLowerCase().trim(); return this.dataService.stores().filter(s => !q || s.name.toLowerCase().includes(q)); });
  filteredCoupons = computed(() => { const q = this.couponSearchQuery().toLowerCase().trim(); return this.dataService.coupons().filter(c => { if(!q)return true; return c.title.toLowerCase().includes(q) || (c.code && c.code.toLowerCase().includes(q)) || this.getStoreName(c.storeId).toLowerCase().includes(q); }); });
  getCategoryName(slug: string|undefined) { return this.dataService.categories().find(c => c.slug === slug)?.name || slug; }
  getStoreName(id: string) { return this.dataService.stores().find(s => s.id === id)?.name || 'غير معروف'; }

  // --- Stats Helpers ---
  expiredActiveCoupons = computed(() => {
    const now = new Date(); now.setHours(0,0,0,0);
    return this.dataService.coupons().filter(c => c.isActive && c.expiryDate && new Date(c.expiryDate) < now);
  });
  expiringSoonCoupons = computed(() => {
    const now = new Date(); now.setHours(0,0,0,0);
    const nextWeek = new Date(); nextWeek.setDate(now.getDate() + 7);
    return this.dataService.coupons().filter(c => c.isActive && c.expiryDate && new Date(c.expiryDate) >= now && new Date(c.expiryDate) <= nextWeek);
  });

  // Helper for row styling
  getCouponExpiryStatus(dateStr?: string): 'expired' | 'soon' | 'valid' {
    if (!dateStr) return 'valid';
    const today = new Date();
    today.setHours(0,0,0,0);
    const expiry = new Date(dateStr);
    const warningLine = new Date(today);
    warningLine.setDate(today.getDate() + 7);

    if (expiry < today) return 'expired';
    if (expiry <= warningLine) return 'soon';
    return 'valid';
  }

  getCouponRowClass(dateStr?: string): string {
    const status = this.getCouponExpiryStatus(dateStr);
    if (status === 'expired') return 'bg-red-50 hover:bg-red-100 border-l-4 border-l-red-500';
    if (status === 'soon') return 'bg-amber-50 hover:bg-amber-100 border-l-4 border-l-amber-500';
    return 'hover:bg-slate-50 border-l-4 border-l-transparent';
  }

  // --- Other Methods (Fully Restored) ---
  async saveTrackingSettings() { 
     this.isSubmitting.set(true); 
     try { await this.dataService.saveTrackingConfig(this.trackingForm.value as any); this.toast.show('تم حفظ إعدادات التتبع','success'); } 
     catch(e){this.toast.show('خطأ','error');} finally{this.isSubmitting.set(false);} 
  }
  async saveSocialSettings() {
     this.isSubmitting.set(true); 
     try { await this.dataService.saveSocialConfig(this.socialForm.value as any); this.toast.show('تم حفظ الروابط','success'); } 
     catch(e){this.toast.show('خطأ','error');} finally{this.isSubmitting.set(false);} 
  }

  initCreateCategory() { this.categoryForm.reset({ icon: '🏷️' }); this.isEditingCategory.set(false); this.showCategoryForm.set(true); }
  initEditCategory(cat: Category) { this.categoryForm.patchValue(cat); this.editingCategoryId.set(cat.id); this.isEditingCategory.set(true); this.showCategoryForm.set(true); }
  cancelCategoryForm() { this.showCategoryForm.set(false); }
  async submitCategory() { if(this.categoryForm.invalid)return; this.isSubmitting.set(true); try { if(this.isEditingCategory() && this.editingCategoryId()) await this.dataService.updateCategory(this.editingCategoryId()!, this.categoryForm.value); else await this.dataService.addCategory(this.categoryForm.value as any); this.toast.show('تم الحفظ', 'success'); this.showCategoryForm.set(false); } catch(e){this.toast.show('خطأ','error');} finally { this.isSubmitting.set(false); } }
  async deleteCategory(id: string) { if(confirm('حذف؟')) await this.dataService.deleteCategory(id); }

  // New Method for Categories
  async resetCategories() {
     if(confirm('سيتم حذف جميع التصنيفات الحالية واستبدالها بالهيكلة الجديدة (السعودية، الإمارات، مصر). هل أنت متأكد؟')) {
        this.isSubmitting.set(true);
        try { 
           await this.dataService.restoreDefaultCategories(); 
           this.toast.show('تم تحديث هيكلة التصنيفات بنجاح', 'success'); 
        } catch(e) { 
           this.toast.show('حدث خطأ أثناء التحديث', 'error'); 
           console.error(e);
        } finally { 
           this.isSubmitting.set(false); 
        }
     }
  }

  initCreateSlide() { this.slideForm.reset({ countryCodes: [], linkUrl: '' }); this.isEditingSlide.set(false); this.showSlideForm.set(true); }
  initEditSlide(slide: Slide) { this.slideForm.patchValue({ ...slide, countryCodes: slide.countryCodes||[], linkUrl: slide.linkUrl||'' }); this.editingSlideId.set(slide.id); this.isEditingSlide.set(true); this.showSlideForm.set(true); }
  async submitSlide() { if(this.slideForm.invalid)return; this.isSubmitting.set(true); try { if(this.isEditingSlide()&&this.editingSlideId()) await this.dataService.updateSlide(this.editingSlideId()!, this.slideForm.value); else await this.dataService.addSlide(this.slideForm.value as any); this.toast.show('تم','success'); this.showSlideForm.set(false); } catch(e){this.toast.show('Error','error');} finally{this.isSubmitting.set(false);} }
  async deleteSlide(id: string) { await this.dataService.deleteSlide(id); }
  toggleSlideCountry(code: string, e: any) { const c=this.slideForm.get('countryCodes')?.value||[]; this.slideForm.patchValue({countryCodes:e.target.checked?[...c,code]:c.filter((x:string)=>x!==code)}); }
  isSlideCountryChecked(code: string) { return this.slideForm.get('countryCodes')?.value?.includes(code); }

  initCreateAd() { this.adForm.reset({ type: 'image', isActive: true, order: 0, countryCodes: [] }); this.isEditingAd.set(false); this.showAdForm.set(true); }
  initEditAd(ad: AdBanner) { this.adForm.patchValue({...ad, type: ad.type || 'image', countryCodes: ad.countryCodes||[]}); this.editingAdId.set(ad.id); this.isEditingAd.set(true); this.showAdForm.set(true); }
  async submitAd() { if(this.adForm.invalid)return; this.isSubmitting.set(true); try { if(this.isEditingAd()&&this.editingAdId()) await this.dataService.updateAdBanner(this.editingAdId()!, this.adForm.value as any); else await this.dataService.addAdBanner(this.adForm.value as any); this.toast.show('تم','success'); this.showAdForm.set(false); } catch(e){this.toast.show('Error','error');} finally{this.isSubmitting.set(false);} }
  async deleteAd(id: string) { await this.dataService.deleteAdBanner(id); }
  toggleAdCountry(code: string, e: any) { const c=this.adForm.get('countryCodes')?.value||[]; this.adForm.patchValue({countryCodes:e.target.checked?[...c,code]:c.filter((x:string)=>x!==code)}); }
  isAdCountryChecked(code: string) { return this.adForm.get('countryCodes')?.value?.includes(code); }

  initQuill(retry=0) {
    if (typeof Quill === 'undefined') { if (retry < 10) setTimeout(() => this.initQuill(retry+1), 200); return; }
    if (!this.editorContainer?.nativeElement) { if (retry < 5) setTimeout(() => this.initQuill(retry+1), 200); return; }
    if (this.quillInstance && !this.editorContainer.nativeElement.querySelector('.ql-editor')) this.quillInstance = null;
    if (this.quillInstance) return;
    try {
        this.quillInstance = new Quill(this.editorContainer.nativeElement, { theme: 'snow', modules: { toolbar: [[{ header: [2, 3, false] }], ['bold', 'italic', 'underline'], [{ 'list': 'bullet' }], [{ 'direction': 'rtl' }], ['link', 'clean']] } });
        const val = this.storeForm.get('longDescription')?.value || '';
        if (val) this.quillInstance.root.innerHTML = val;
        this.quillInstance.on('text-change', () => this.storeForm.patchValue({ longDescription: this.quillInstance.root.innerHTML }, { emitEvent: false }));
    } catch(e) { console.error(e); }
  }
  
  initCreateStore() { this.storeForm.reset({ isActive: true, countryCodes: ['sa'], category: '' }); this.isEditingStore.set(false); this.showStoreForm.set(true); this.quillInstance = null; setTimeout(()=>this.initQuill(),100); }
  initEditStore(s: Store) { this.storeForm.patchValue({...s, seo: {...s.seo, slug: s.slug}}); this.editingStoreId.set(s.id); this.isEditingStore.set(true); this.showStoreForm.set(true); this.quillInstance=null; setTimeout(()=>this.initQuill(),100); }
  cancelStoreForm() { this.showStoreForm.set(false); this.quillInstance=null; }
  onStoreSearchChange(q: string) { this.storeSearchQuery.set(q); }
  async submitStore() { if(this.storeForm.invalid)return; this.isSubmitting.set(true); try { const data: any={...this.storeForm.value, slug: this.storeForm.get('seo.slug')?.value || this.generateSlug(this.storeForm.get('name')?.value)}; if(this.isEditingStore() && this.editingStoreId()) await this.dataService.updateStore(this.editingStoreId()!, data); else await this.dataService.addStore(data); this.toast.show('تم الحفظ','success'); this.showStoreForm.set(false); } catch(e){this.toast.show('خطأ','error');} finally { this.isSubmitting.set(false); } }
  async deleteStore(id: string) { if(confirm('حذف؟')) await this.dataService.deleteStore(id); }
  async toggleStoreStatus(s: Store) { await this.dataService.toggleStoreStatus(s.id, s.isActive); }
  isStoreCountryChecked(code: string): boolean { return (this.storeForm.get('countryCodes')?.value || []).includes(code); }
  toggleStoreCountry(code: string, e: any) { const c = this.storeForm.get('countryCodes')?.value||[]; this.storeForm.patchValue({ countryCodes: e.target.checked ? [...c, code] : c.filter((x: string)=>x!==code) }); }

  initCreateCoupon() { this.couponForm.reset({ isActive: true, isVerified: true, countryCodes: ['sa'], storeId: '' }); this.isEditingCoupon.set(false); this.showCouponForm.set(true); }
  initEditCoupon(c: Coupon) { this.couponForm.patchValue(c); this.editingCouponId.set(c.id); this.isEditingCoupon.set(true); this.showCouponForm.set(true); }
  cancelCouponForm() { this.showCouponForm.set(false); }
  onCouponSearchChange(q: string) { this.couponSearchQuery.set(q); }
  async submitCoupon() { if(this.couponForm.invalid)return; this.isSubmitting.set(true); try { const val = this.couponForm.value; if ((!val.categories || val.categories.length === 0) && val.storeId) { const s = this.dataService.stores().find(x => x.id === val.storeId); if (s && s.category) val.categories = [s.category]; } if(this.isEditingCoupon() && this.editingCouponId()) await this.dataService.updateCoupon(this.editingCouponId()!, val as any); else await this.dataService.addCoupon(val as any); this.toast.show('تم الحفظ','success'); this.showCouponForm.set(false); } catch(e){this.toast.show('خطأ','error');} finally { this.isSubmitting.set(false); } }
  async deleteCoupon(id: string) { if(confirm('حذف؟')) await this.dataService.deleteCoupon(id); }
  async toggleCouponStatus(c: Coupon) { await this.dataService.toggleCouponStatus(c.id, c.isActive); }
  isCouponCountryChecked(code: string): boolean { return (this.couponForm.get('countryCodes')?.value || []).includes(code); }
  toggleCouponCountry(code: string, e: any) { const c = this.couponForm.get('countryCodes')?.value||[]; this.couponForm.patchValue({ countryCodes: e.target.checked ? [...c, code] : c.filter((x: string)=>x!==code) }); }

  private generateSlug(text: string) { if(!text)return''; return text.toString().toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w\-\u0621-\u064A]/g, '').replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, ''); }
}