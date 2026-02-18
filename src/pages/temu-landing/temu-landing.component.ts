import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title, Meta } from '@angular/platform-browser';

@Component({
  selector: 'app-temu-landing',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-slate-50 font-sans text-slate-800 dir-rtl pb-24 md:pb-0 relative overflow-x-hidden" dir="rtl">
      
      <!-- Floating Shapes for decoration -->
      <div class="absolute top-0 right-0 w-64 h-64 bg-orange-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div class="absolute top-0 left-0 w-64 h-64 bg-red-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

      <!-- HERO SECTION -->
      <header class="relative pt-12 pb-8 px-6 text-center">
        <!-- Content width set to 75% on desktop -->
        <div class="w-full md:w-3/4 mx-auto">
          <!-- Logo/Brand Hint -->
          <div class="inline-flex items-center justify-center bg-white p-3 rounded-2xl shadow-sm mb-6 animate-bounce-slow">
            <span class="text-3xl font-black text-orange-600 tracking-tighter">Temu</span>
            <span class="mx-2 text-gray-300">|</span>
            <span class="text-sm font-bold text-gray-600">عروض خيالية</span>
          </div>

          <h1 class="text-4xl md:text-5xl font-black text-slate-900 mb-4 leading-tight">
            تسوّق بأسعار <span class="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">لا تصدق</span> مع Temu!
          </h1>
          
          <p class="text-lg text-slate-600 mb-6 font-medium">
            اكتشف آلاف المنتجات والعروض اليومية التي تصلك لباب بيتك 🎁
          </p>

          <!-- Free Shipping & Returns Badges -->
          <div class="flex flex-wrap justify-center gap-3 mb-8 animate-fade-in-up">
            <div class="flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full font-bold text-sm shadow-sm border border-green-200 transform transition-transform hover:scale-105">
               <span class="text-lg">🚚</span>
               <span>شحن مجاني</span>
            </div>
            <div class="flex items-center gap-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-full font-bold text-sm shadow-sm border border-blue-200 transform transition-transform hover:scale-105">
               <span class="text-lg">🔄</span>
               <span>إرجاع مجاني (90 يوم)</span>
            </div>
          </div>

          <!-- Main Code Box -->
          <div class="bg-white border-2 border-orange-100 rounded-3xl p-2 shadow-xl shadow-orange-100/50 transform transition-all hover:scale-[1.02] mb-8 relative overflow-hidden group max-w-3xl mx-auto">
            <div class="absolute top-0 left-0 bg-red-500 text-white text-[10px] px-2 py-1 rounded-br-lg font-bold z-10">حصري</div>
            <div class="flex flex-col md:flex-row items-center justify-between gap-4 p-4">
              <div class="text-center md:text-right flex-1">
                <p class="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">كود الخصم</p>
                <div class="text-3xl font-mono font-black text-slate-800 tracking-widest select-all">alg020393</div>
              </div>
              <button (click)="copyCode()" 
                      class="w-full md:w-auto bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-3.5 px-8 rounded-xl shadow-lg shadow-orange-200 transition-all active:scale-95 flex items-center justify-center gap-2">
                @if(copied()) {
                  <span>✅ تم النسخ</span>
                } @else {
                  <span>✂️ انسخ الكود</span>
                }
              </button>
            </div>
          </div>

          <!-- Download App Button (Highlighted Offer) -->
          <div class="mb-8 max-w-lg mx-auto relative z-10">
             <div class="absolute -inset-1 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl blur opacity-75 animate-pulse"></div>
             <a href="https://temu.to/k/eb9rdg9jcuo" target="_blank" 
                class="relative block w-full bg-slate-900 hover:bg-black text-white py-4 rounded-xl shadow-2xl transition-all transform hover:-translate-y-1 flex items-center justify-center gap-4 group">
                <div class="bg-white/10 p-2 rounded-lg group-hover:scale-110 transition-transform">
                    <svg class="w-8 h-8 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
                <div class="text-right">
                    <div class="text-[10px] font-bold text-yellow-400 uppercase tracking-widest mb-0.5">عرض خاص للمستخدمين الجدد</div>
                    <div class="text-xl font-black leading-none">حمل التطبيق واربح <span class="text-yellow-400 text-2xl">400 درهم</span> 💰</div>
                </div>
             </a>
             <p class="text-xs text-gray-500 mt-3 font-medium">عرض لفترة محدودة! اضغط للتحميل والحصول على المكافأة</p>
          </div>

          <p class="text-sm text-slate-400 animate-pulse">👇 انزل تحت وشوف طريقة الاستخدام</p>
        </div>
      </header>

      <!-- HOW IT WORKS -->
      <section class="py-12 px-4 bg-gradient-to-r from-orange-500 to-red-600 text-white relative overflow-hidden">
        <!-- Background Pattern -->
        <div class="absolute inset-0 opacity-10" style="background-image: radial-gradient(#fff 1px, transparent 1px); background-size: 20px 20px;"></div>
        
        <!-- Content width set to 75% on desktop -->
        <div class="w-full md:w-3/4 mx-auto relative z-10 text-center">
          <h2 class="text-3xl font-black mb-10">كيف تستفيد من الخصم؟ 💡</h2>
          
          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <!-- Step 1 -->
            <div class="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <div class="w-12 h-12 bg-white text-orange-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">1</div>
              <h3 class="font-bold text-xl mb-2">انسخ الكود</h3>
              <div class="font-mono bg-black/20 rounded px-2 py-1 inline-block dir-ltr">alg020393</div>
            </div>

            <!-- Step 2 -->
            <div class="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 relative overflow-hidden">
               <div class="absolute -right-6 -top-6 bg-yellow-400 text-red-900 font-black text-xs px-8 py-1 rotate-45 shadow-sm z-20">400 درهم</div>
              <div class="w-12 h-12 bg-white text-orange-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">2</div>
              <h3 class="font-bold text-xl mb-2">حمل التطبيق</h3>
              <p class="text-white/80 text-sm mb-4">حمل التطبيق الآن واحصل على حزمة كوبونات بقيمة <span class="text-yellow-300 font-bold text-lg">400 درهم</span>.</p>
              <a href="https://temu.to/k/eb9rdg9jcuo" target="_blank" class="inline-block bg-white text-orange-600 px-4 py-2 rounded-lg font-bold text-sm hover:bg-gray-100 transition shadow-lg">اضغط هنا للتحميل</a>
            </div>

            <!-- Step 3 -->
            <div class="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <div class="w-12 h-12 bg-white text-orange-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">3</div>
              <h3 class="font-bold text-xl mb-2">استمتع بالتوفير</h3>
              <p class="text-white/80 text-sm">الصق الكود عند الدفع وشوف السعر ينزل!</p>
            </div>
          </div>
        </div>
      </section>

      <!-- STICKY BOTTOM CTA (Mobile) -->
      <div class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 pb-6 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] md:static md:bg-transparent md:border-0 md:shadow-none z-50">
        <div class="w-full md:w-3/4 mx-auto flex gap-3 items-center">
          <button (click)="copyCode()" 
                  class="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-3 rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 text-sm h-14">
            @if(copied()) {
              <span>✅ تم النسخ</span>
            } @else {
              <span>✂️ انسخ الكود</span>
            }
          </button>
          
          <a href="https://temu.to/k/eb9rdg9jcuo" target="_blank"
             class="flex-1 bg-slate-900 hover:bg-black text-white font-bold py-2 rounded-xl shadow-lg transition-all active:scale-95 flex flex-col items-center justify-center leading-none gap-1 h-14">
             <span class="text-[10px] text-yellow-400 font-medium">حمّل التطبيق</span>
             <span class="text-sm">واربح 400 درهم 💰</span>
          </a>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .animate-blob { animation: blob 7s infinite; }
    .animation-delay-2000 { animation-delay: 2s; }
    .animate-bounce-slow { animation: bounce 3s infinite; }
    .animate-fade-in-up { animation: fadeInUp 0.5s ease-out forwards; opacity: 0; transform: translateY(10px); }
    @keyframes fadeInUp { to { opacity: 1; transform: translateY(0); } }
    @keyframes blob {
      0% { transform: translate(0px, 0px) scale(1); }
      33% { transform: translate(30px, -50px) scale(1.1); }
      66% { transform: translate(-20px, 20px) scale(0.9); }
      100% { transform: translate(0px, 0px) scale(1); }
    }
  `]
})
export class TemuLandingComponent {
  copied = signal(false);

  constructor(private title: Title, private meta: Meta) {
    this.title.setTitle('كود خصم Temu حصري | اربح 400 درهم');
    this.meta.updateTag({ name: 'description', content: 'استخدم كود Temu الحصري alg020393. حمل التطبيق الآن واربح 400 درهم كهدية ترحيبية. تسوق الآن ووفر المال!' });
    this.meta.updateTag({ name: 'theme-color', content: '#f97316' });
  }

  copyCode() {
    navigator.clipboard.writeText('alg020393').then(() => {
      this.copied.set(true);
      // Reset text after 2 seconds
      setTimeout(() => {
        this.copied.set(false);
      }, 3000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  }
}