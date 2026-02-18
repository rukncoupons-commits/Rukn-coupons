import { Injectable, inject } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { SeoConfig, Store, Coupon, Country, BlogPost, FAQItem } from './data.service';

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private titleService: Title = inject(Title);
  private metaService: Meta = inject(Meta);

  /**
   * Updates SEO tags for the current page.
   */
  updateSeo(
    defaultTitle: string, 
    defaultDescription: string, 
    seoConfig?: SeoConfig,
    defaultImage?: string
  ) {
    const title = seoConfig?.metaTitle || defaultTitle;
    const description = seoConfig?.metaDescription || defaultDescription;
    const ogTitle = seoConfig?.ogTitle || title;
    const ogDescription = seoConfig?.ogDescription || description;
    const image = seoConfig?.ogImage || defaultImage || 'https://picsum.photos/1200/630';

    this.titleService.setTitle(title);
    this.metaService.updateTag({ name: 'description', content: description });

    this.metaService.updateTag({ property: 'og:title', content: ogTitle });
    this.metaService.updateTag({ property: 'og:description', content: ogDescription });
    this.metaService.updateTag({ property: 'og:image', content: image });
    this.metaService.updateTag({ property: 'og:type', content: 'website' });

    this.metaService.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.metaService.updateTag({ name: 'twitter:title', content: ogTitle });
    this.metaService.updateTag({ name: 'twitter:description', content: ogDescription });
    this.metaService.updateTag({ name: 'twitter:image', content: image });

    // New: Advanced Tags
    if (seoConfig?.noIndex) {
       this.metaService.updateTag({ name: 'robots', content: 'noindex, nofollow' });
    } else {
       this.metaService.updateTag({ name: 'robots', content: 'index, follow' });
    }

    if (seoConfig?.canonicalUrl) {
       let link: HTMLLinkElement | null = document.querySelector("link[rel='canonical']");
       if (!link) {
          link = document.createElement('link');
          link.setAttribute('rel', 'canonical');
          document.head.appendChild(link);
       }
       link.setAttribute('href', seoConfig.canonicalUrl);
    }
  }

  /**
   * Dynamically updates hreflang tags for multi-country support.
   * Assumes URL structure: /:country/:rest_of_path
   */
  updateHreflangTags(countries: Country[], currentPath: string) {
    // Remove existing hreflang tags
    document.querySelectorAll("link[rel='alternate'][hreflang]").forEach(el => el.remove());

    const baseUrl = document.location.origin;
    
    // Extract the path after the country code
    // Example: /sa/stores -> parts=["", "sa", "stores"]
    const parts = currentPath.split('/');
    if (parts.length < 2) return; // Root path or invalid

    const currentCountryCode = parts[1]; // e.g., 'sa'
    // Check if the first segment is actually a known country code
    const isCountryRoute = countries.some(c => c.code === currentCountryCode);
    
    if (!isCountryRoute) return;

    const suffix = parts.slice(2).join('/'); // e.g., 'stores'

    countries.forEach(country => {
       const link = document.createElement('link');
       link.setAttribute('rel', 'alternate');
       link.setAttribute('hreflang', `ar-${country.code}`); // e.g. ar-sa, ar-ae
       
       // Construct URL: origin + / + code + / + suffix
       const newUrl = `${baseUrl}/#/${country.code}${suffix ? '/' + suffix : ''}`;
       link.setAttribute('href', newUrl);
       
       document.head.appendChild(link);
    });

    // X-Default (usually defaults to SA or root)
    const xDefault = document.createElement('link');
    xDefault.setAttribute('rel', 'alternate');
    xDefault.setAttribute('hreflang', 'x-default');
    xDefault.setAttribute('href', `${baseUrl}/#/sa${suffix ? '/' + suffix : ''}`);
    document.head.appendChild(xDefault);
  }

  /**
   * Injects JSON-LD Schema into the <head>
   */
  setJsonLd(data: any) {
    this.removeJsonLd();
    
    if (!data) return;

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(data);
    script.id = 'app-json-ld';
    document.head.appendChild(script);
  }

  private removeJsonLd() {
    const script = document.getElementById('app-json-ld');
    if (script) {
      script.remove();
    }
  }

  /**
   * Generates Schema for a Store (part of @graph)
   */
  generateStoreSchema(store: Store, country: Country | undefined): any {
    const baseUrl = document.location.origin;
    const countryCode = country?.code || 'sa';
    const storeUrl = `${baseUrl}/${countryCode}/${store.slug}`;
    const storeId = `${storeUrl}#store`;

    return {
      "@type": "Store",
      "@id": storeId,
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": storeUrl
      },
      "name": store.name,
      "description": store.description,
      "url": storeUrl,
      "inLanguage": "ar",
      "logo": {
        "@type": "ImageObject",
        "url": store.logoUrl
      },
      "image": {
        "@type": "ImageObject",
        "url": store.logoUrl
      },
      "areaServed": {
        "@type": "Country",
        "name": country?.name || "Global",
        "identifier": countryCode.toUpperCase()
      }
    };
  }

  /**
   * Generates Schema for a Coupon/Deal (Offer) (part of @graph)
   */
  generateOfferSchema(coupon: Coupon, store: Store, country: Country | undefined): any {
    const baseUrl = document.location.origin;
    const countryCode = country?.code || 'sa';
    const storeUrl = `${baseUrl}/${countryCode}/${store.slug}`;
    const storeId = `${storeUrl}#store`;
    const couponUrl = `${storeUrl}?coupon=${coupon.id}`; // Virtual anchor for unique URL

    const schema: any = {
      "@type": "Offer",
      "name": coupon.title,
      "description": coupon.description,
      "url": couponUrl,
      "inLanguage": "ar",
      "availability": "https://schema.org/InStock",
      "seller": {
        "@id": storeId // Reference the Store Entity ID
      },
      "areaServed": {
        "@type": "Country",
        "name": country?.name || "Global",
        "identifier": countryCode.toUpperCase()
      }
    };

    if (coupon.code) {
      schema["couponCode"] = coupon.code;
    }

    if (coupon.expiryDate) {
      schema["validThrough"] = coupon.expiryDate;
    }

    return schema;
  }

  /**
   * Generates BlogPosting Schema
   */
  generateBlogPostingSchema(post: BlogPost, countryCode: string): any {
    const baseUrl = document.location.origin;
    const url = `${baseUrl}/${countryCode}/blog/${post.slug}`;

    return {
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": url
      },
      "headline": post.title,
      "description": post.excerpt,
      "image": post.image,
      "author": {
        "@type": "Person",
        "name": post.author
      },
      "publisher": {
        "@type": "Organization",
        "name": "ركن الكوبونات",
        "logo": {
          "@type": "ImageObject",
          "url": "https://picsum.photos/100/100" // Placeholder
        }
      },
      "datePublished": post.date, // Needs ISO format ideally, but simplified here
      "dateModified": post.updatedAt || post.date,
      "inLanguage": "ar"
    };
  }

  /**
   * Generates FAQ Schema
   */
  generateFAQSchema(faqs: FAQItem[]): any {
    return {
      "@type": "FAQPage",
      "mainEntity": faqs.map(item => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }))
    };
  }

  /**
   * Generates Breadcrumb Schema
   */
  generateBreadcrumbSchema(items: { name: string; url: string }[]): any {
    return {
      "@type": "BreadcrumbList",
      "itemListElement": items.map((item, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": item.name,
        "item": item.url
      }))
    };
  }

  /**
   * Generates WebSite Schema (for Home) (part of @graph)
   */
  generateWebsiteSchema(): any {
    const baseUrl = document.location.origin;
    return {
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      "url": baseUrl,
      "name": "ركن الكوبونات",
      "inLanguage": "ar",
      "publisher": {
        "@type": "Organization",
        "name": "ركن الكوبونات",
        "logo": {
            "@type": "ImageObject",
            "url": "https://picsum.photos/100/100" // Placeholder, should be real logo asset
        }
      },
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": `${baseUrl}/sa/coupons?q={search_term_string}`
        },
        "query-input": "required name=search_term_string"
      }
    };
  }
}