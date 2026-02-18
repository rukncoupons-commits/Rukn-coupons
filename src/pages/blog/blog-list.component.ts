import { Component, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DataService } from '../../services/data.service';
import { SeoService } from '../../services/seo.service';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

@Component({
  selector: 'app-blog-list',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent, SidebarComponent],
  template: `
    <app-header></app-header>
    
    <main class="min-h-screen bg-gray-50 py-12">
      <div class="container mx-auto px-4">
        
        <div class="mb-12">
           <h1 class="text-3xl md:text-4xl font-black text-gray-800 mb-4">مدونة نصائح التسوق</h1>
           <p class="text-gray-500 max-w-2xl">أحدث المقالات، شروحات استخدام الكوبونات، وأفضل مواسم التخفيضات في {{ dataService.currentCountry()?.name }}</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <!-- Blog Posts -->
          <div class="lg:col-span-8 xl:col-span-9">
             @if (dataService.currentCountryBlogPosts().length > 0) {
              <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                @for (post of dataService.currentCountryBlogPosts(); track post.id) {
                  <article class="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow border border-gray-100 flex flex-col h-full">
                     <a [routerLink]="['/', dataService.selectedCountryCode(), 'blog', post.slug]" class="block h-56 overflow-hidden relative group">
                       <img [src]="post.image" [alt]="post.title" class="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500">
                       <div class="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
                     </a>
                     <div class="p-6 flex-1 flex flex-col">
                        <div class="flex items-center justify-between mb-3 text-xs text-gray-400">
                           <span class="flex items-center gap-1">📅 {{ post.date }}</span>
                           <span class="bg-blue-50 text-blue-600 px-2 py-1 rounded-full">{{ getCategoryName(post.category) }}</span>
                        </div>
                        <h2 class="text-xl font-bold text-gray-800 mb-3 leading-tight hover:text-blue-600 transition-colors">
                          <a [routerLink]="['/', dataService.selectedCountryCode(), 'blog', post.slug]">{{ post.title }}</a>
                        </h2>
                        <p class="text-gray-500 text-sm line-clamp-3 mb-4 flex-1">{{ post.excerpt }}</p>
                        <a [routerLink]="['/', dataService.selectedCountryCode(), 'blog', post.slug]" class="text-blue-600 font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all">
                          قراءة المزيد <span>&larr;</span>
                        </a>
                     </div>
                  </article>
                }
              </div>
            } @else {
              <div class="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                 <div class="text-5xl mb-4">📝</div>
                 <h3 class="text-xl font-bold text-gray-800 mb-2">لا توجد مقالات حالياً</h3>
                 <p class="text-gray-500">جاري كتابة محتوى جديد ومفيد، يرجى العودة لاحقاً.</p>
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
export class BlogListComponent {
  dataService = inject(DataService);
  seoService = inject(SeoService);
  route: ActivatedRoute = inject(ActivatedRoute);

  constructor() {
    this.route.params.subscribe(params => {
      const country = params['country'];
      if(country) this.dataService.setCountry(country);
    });

    effect(() => {
      const c = this.dataService.currentCountry();
      if (c) {
        this.seoService.updateSeo(
          `مدونة نصائح التسوق في ${c.name} | ركن الكوبونات`, 
          `تعرف على طرق التوفير وأسرار التسوق الذكي في ${c.name}. شروحات للكوبونات وعروض المتاجر.`
        );
      }
    });
  }

  getCategoryName(slug: string) {
    return this.dataService.categories().find(c => c.slug === slug)?.name || slug;
  }
}