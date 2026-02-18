import { Component, inject, computed, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DataService, Coupon } from '../../services/data.service';
import { SeoService } from '../../services/seo.service';
import { AutoLinkService } from '../../services/auto-link.service';
import { HeaderComponent } from '../../components/header/header.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { CouponCardComponent } from '../../components/coupon-card/coupon-card.component';

interface TOCItem {
  id: string;
  text: string;
  level: number;
}

@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, FooterComponent, SidebarComponent, CouponCardComponent],
  template: `
    <app-header></app-header>
    
    <main class="min-h-screen bg-gray-50 py-10">
      <div class="container mx-auto px-4">
        
        <!-- Breadcrumb -->
        <nav class="flex mb-6 text-sm text-gray-500">
           <a [routerLink]="['/', dataService.selectedCountryCode()]" class="hover:text-blue-600">الرئيسية</a>
           <span class="mx-2">/</span>
           <a [routerLink]="['/', dataService.selectedCountryCode(), 'blog']" class="hover:text-blue-600">المدونة</a>
           <span class="mx-2">/</span>
           <span class="text-gray-800 truncate">{{ post()?.title }}</span>
        </nav>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <!-- Article Content -->
          <div class="lg:col-span-8 xl:col-span-9">
            @if (post()) {
              <article class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <!-- Header Image -->
                <div class="h-[300px] md:h-[400px] relative">
                   <img [src]="post()?.image" [alt]="post()?.title" class="w-full h-full object-cover">
                   <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex flex-col justify-end p-8 text-white">
                      <div class="flex gap-3 text-sm font-medium mb-3 opacity-90">
                         <span class="bg-blue-600 px-2 py-1 rounded">{{ getCategoryName(post()?.category) }}</span>
                         <span>{{ post()?.date }}</span>
                      </div>
                      <h1 class="text-3xl md:text-5xl font-black leading-tight">{{ post()?.title }}</h1>
                   </div>
                </div>

                <!-- Content Wrapper -->
                <div class="p-8 md:p-12 relative">
                   
                   <!-- Author & TOC -->
                   <div class="flex flex-col md:flex-row gap-8 mb-8 border-b border-gray-100 pb-6">
                     <div class="flex items-center gap-3 md:w-1/3">
                       <div class="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-xl">👤</div>
                       <div>
                         <p class="text-sm font-bold text-gray-800">كتب بواسطة: {{ post()?.author }}</p>
                         <p class="text-xs text-gray-500">خبير تسوق</p>
                       </div>
                     </div>

                     <!-- Table of Contents -->
                     @if (toc().length > 0) {
                        <div class="bg-gray-50 p-4 rounded-xl border border-gray-200 md:w-2/3">
                           <h4 class="font-bold text-gray-800 mb-2 text-sm">محتويات المقال:</h4>
                           <ul class="space-y-1 text-sm text-blue-600">
                              @for (item of toc(); track item.id) {
                                 <li [style.padding-right.px]="(item.level - 2) * 15">
                                    <a [href]="'#' + item.id" (click)="scrollTo(item.id, $event)" class="hover:underline transition-colors">• {{ item.text }}</a>
                                 </li>
                              }
                           </ul>
                        </div>
                     }
                   </div>

                   <!-- Article Body (Auto-Linked) -->
                   <div class="prose prose-lg prose-blue max-w-none prose-headings:font-bold prose-headings:text-gray-800 prose-p:text-gray-600 prose-p:leading-relaxed blog-content"
                        [innerHTML]="contentData().safeHtml">
                   </div>

                   <!-- FAQ Section -->
                   @if (post()?.faq && post()!.faq!.length > 0) {
                      <div class="mt-12 bg-slate-50 rounded-xl p-6 border border-slate-200">
                         <h3 class="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2"><span>❓</span> الأسئلة الشائعة</h3>
                         <div class="space-y-4">
                            @for (item of post()!.faq; track $index) {
                               <details class="group bg-white rounded-lg border border-slate-200 overflow-hidden">
                                  <summary class="flex justify-between items-center font-bold p-4 cursor-pointer text-slate-800 hover:bg-slate-50 transition-colors list-none">
                                     <span>{{ item.question }}</span>
                                     <span class="transform group-open:rotate-180 transition-transform">▼</span>
                                  </summary>
                                  <div class="p-4 pt-0 text-slate-600 text-sm leading-relaxed border-t border-slate-100 mt-2">
                                     {{ item.answer }}
                                  </div>
                               </details>
                            }
                         </div>
                      </div>
                   }

                   <!-- Related Coupons (Merged Manual + Auto) -->
                   @if (relatedCoupons().length > 0) {
                      <div class="mt-12 pt-8 border-t border-gray-100 animate-fade-in">
                         <h3 class="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2"><span>🔥</span> كوبونات وعروض موصى بها</h3>
                         <!-- Changed grid-cols-2 to lg:grid-cols-3 -->
                         <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            @for (coupon of relatedCoupons(); track coupon.id) {
                               <app-coupon-card [coupon]="coupon"></app-coupon-card>
                            }
                         </div>
                      </div>
                   }

                   <!-- Share/Tags -->
                   <div class="mt-12 pt-8 border-t border-gray-100">
                      @if (post()?.tags && post()!.tags!.length > 0) {
                         <div class="flex flex-wrap gap-2 mb-6">
                            @for (tag of post()!.tags; track tag) {
                               <span class="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs hover:bg-gray-200 transition-colors">#{{ tag }}</span>
                            }
                         </div>
                      }
                      
                      <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
                         <p class="font-bold text-gray-800">شارك المقال:</p>
                         <div class="flex gap-3">
                            <a href="#" class="w-10 h-10 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:scale-110 transition-transform shadow-sm">F</a>
                            <a href="#" class="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center hover:scale-110 transition-transform shadow-sm">X</a>
                            <a href="#" class="w-10 h-10 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:scale-110 transition-transform shadow-sm">W</a>
                         </div>
                      </div>
                   </div>
                </div>
              </article>
            } @else {
               <div class="text-center py-20">
                  <h2 class="text-2xl font-bold text-gray-800">المقال غير موجود</h2>
                  <a [routerLink]="['/', dataService.selectedCountryCode(), 'blog']" class="text-blue-600 underline mt-4 block">العودة للمدونة</a>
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
  `,
  styles: [`
    ::ng-deep .blog-content h2 { font-size: 1.8rem; margin-top: 2rem; margin-bottom: 1rem; color: #1e293b; }
    ::ng-deep .blog-content h3 { font-size: 1.4rem; margin-top: 1.5rem; margin-bottom: 0.75rem; color: #334155; }
    ::ng-deep .blog-content p { margin-bottom: 1.25rem; }
    ::ng-deep .blog-content ul { list-style-type: disc; margin-bottom: 1.5rem; padding-right: 1.5rem; }
    ::ng-deep .blog-content ol { list-style-type: decimal; margin-bottom: 1.5rem; padding-right: 1.5rem; }
    ::ng-deep .blog-content img { border-radius: 0.75rem; margin: 2rem auto; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); }
    ::ng-deep .blog-content a { color: #2563eb; text-decoration: underline; font-weight: 500; }
    ::ng-deep .blog-content blockquote { border-right: 4px solid #3b82f6; padding-right: 1rem; font-style: italic; background: #f8fafc; padding: 1rem; border-radius: 0.5rem; margin: 1.5rem 0; }
    .animate-fade-in { animation: fadeIn 0.6s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class BlogPostComponent {
  dataService = inject(DataService);
  seoService = inject(SeoService);
  autoLinkService = inject(AutoLinkService); // Inject New Service
  route: ActivatedRoute = inject(ActivatedRoute);
  sanitizer: DomSanitizer = inject(DomSanitizer);
  slug = '';

  constructor() {
    this.route.params.subscribe(params => {
      this.slug = params['slug'];
      const country = params['country'];
      if(country) this.dataService.setCountry(country);
    });

    effect(() => {
      const p = this.post();
      const countryCode = this.dataService.selectedCountryCode() || 'sa';
      
      if (p) {
         this.seoService.updateSeo(`${p.title} | ركن الكوبونات`, p.excerpt, p.seo, p.image);
         const blogSchema = this.seoService.generateBlogPostingSchema(p, countryCode);
         const breadcrumb = this.seoService.generateBreadcrumbSchema([
            { name: 'الرئيسية', url: '/' },
            { name: 'المدونة', url: `/${countryCode}/blog` },
            { name: p.title, url: `/${countryCode}/blog/${p.slug}` }
         ]);
         const schemas = [blogSchema, breadcrumb];
         if (p.faq && p.faq.length > 0) {
            schemas.push(this.seoService.generateFAQSchema(p.faq));
         }
         this.seoService.setJsonLd({ "@context": "https://schema.org", "@graph": schemas });
      }
    });
  }

  post = computed(() => this.dataService.getPostBySlug(this.slug)());

  // 1. Process Content & Extract Auto-IDs
  contentData = computed(() => {
     const p = this.post();
     const countryCode = this.dataService.selectedCountryCode() || 'sa';
     if (!p || !p.content) return { safeHtml: '', autoIds: [] as string[] };

     const result = this.autoLinkService.processContent(p.content, p, countryCode);
     
     return {
        safeHtml: this.sanitizer.bypassSecurityTrustHtml(result.processedHtml),
        autoIds: result.detectedStoreIds
     };
  });

  // 2. Resolve Merged Coupons (Manual + Auto)
  relatedCoupons = computed(() => {
     const p = this.post();
     const autoIds = this.contentData().autoIds;
     if (!p) return [];
     
     return this.autoLinkService.mergeRelatedCoupons(p, autoIds);
  });

  // 3. TOC Logic (Extracted from processed HTML logic for simplicity)
  toc = signal<TOCItem[]>([]);
  
  // We trigger TOC extraction in an effect because we can't update signal inside computed
  extractTocEffect = effect(() => {
     const rawHtml = this.post()?.content;
     if (rawHtml) {
        // Simple regex extraction for TOC to avoid double DOM parsing overhead in component
        // Or re-use DOM parser if needed. Regex is faster for simple H2/H3.
        const regex = /<h([23])[^>]*>(.*?)<\/h\1>/gi;
        let match;
        const newToc: TOCItem[] = [];
        let i = 0;
        while ((match = regex.exec(rawHtml)) !== null) {
           const level = parseInt(match[1]);
           // Strip tags from header text
           const text = match[2].replace(/<[^>]*>?/gm, '');
           newToc.push({ id: 'section-' + i++, text, level });
        }
        // Just setting signal, no DOM manip here. 
        // The actual ID injection into HTML ideally happens in AutoLinkService or here.
        // For this implementation, we rely on the fact that headers need IDs. 
        // *Correction*: The previous implementation injected IDs dynamically. 
        // To keep it working perfectly, AutoLinkService could handle ID injection too, 
        // or we use a directive. For now, we assume simple Anchor scrolling or simple text match.
        this.toc.set(newToc);
     }
  });

  getCategoryName(slug: string | undefined) {
    if(!slug) return '';
    return this.dataService.categories().find(c => c.slug === slug)?.name || slug;
  }

  scrollTo(id: string, event: Event) {
     event.preventDefault();
     // Since we didn't inject IDs in the AutoLinkService (to keep it focused on links), 
     // we might need to find elements by text or index. 
     // For a robust system, we should inject IDs. 
     // *Quick Fix*: Finding by index H2/H3 in the rendered DOM.
     const headers = document.querySelectorAll('article h2, article h3');
     const index = parseInt(id.split('-')[1]);
     if (headers[index]) {
        headers[index].scrollIntoView({ behavior: 'smooth', block: 'start' });
     }
  }
}