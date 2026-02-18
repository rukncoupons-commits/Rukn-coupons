import { Injectable, inject, effect } from '@angular/core';
import { DataService } from './data.service';

// --- Type Definitions for Window Objects ---
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
    fbq: (...args: any[]) => void;
    ttq: any;
  }
}

@Injectable({
  providedIn: 'root'
})
export class TrackingService {
  private dataService = inject(DataService);

  constructor() {
    // Initialize tracking when config is loaded
    effect(() => {
      const config = this.dataService.trackingConfig();
      if (config) {
        this.initializeTracking(config);
      }
    });
  }

  private initializeTracking(config: any) {
    if (config.enableGA4 && config.ga4MeasurementId) {
      this.initGA4(config.ga4MeasurementId);
    }
    if (config.enableGoogleAds && config.googleAdsConversionId) {
      this.initGoogleAds(config.googleAdsConversionId);
    }
    if (config.enableMeta && config.metaPixelId) {
      this.initMetaPixel(config.metaPixelId);
    }
    if (config.enableTikTok && config.tiktokPixelId) {
      this.initTikTokPixel(config.tiktokPixelId);
    }
  }

  // --- Initialization Helpers ---

  private initGA4(id: string) {
    if (document.getElementById('ga4-script')) return; // Prevent duplicate
    
    // Inject Script
    const script = document.createElement('script');
    script.id = 'ga4-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.appendChild(script);

    // Init DataLayer
    window.dataLayer = window.dataLayer || [];
    window.gtag = function() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, { send_page_view: false }); // We track page views manually via Router
  }

  private initGoogleAds(id: string) {
    if (!window.gtag) { 
       // If GA4 wasn't enabled, we still need basic gtag shim
       window.dataLayer = window.dataLayer || [];
       window.gtag = function() { window.dataLayer.push(arguments); };
       window.gtag('js', new Date());
    }
    window.gtag('config', id); 
  }

  private initMetaPixel(id: string) {
    if (document.getElementById('meta-pixel-script')) return;

    const script = document.createElement('script');
    script.id = 'meta-pixel-script';
    script.innerHTML = `
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '${id}');
      fbq('track', 'PageView');
    `;
    document.head.appendChild(script);
  }

  private initTikTokPixel(id: string) {
     if (document.getElementById('tiktok-pixel-script')) return;

     const script = document.createElement('script');
     script.id = 'tiktok-pixel-script';
     script.innerHTML = `
        !function (w, d, t) {
          w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
          ttq.load('${id}');
          ttq.page();
        }(window, document, 'ttq');
     `;
     document.head.appendChild(script);
  }


  // --- Event Tracking Methods ---

  /**
   * Tracks a page view across all configured platforms.
   * @param url The current URL path
   * @param title The page title
   */
  trackPageView(url: string, title?: string) {
    const config = this.dataService.trackingConfig();

    // GA4
    if (config.enableGA4 && window.gtag) {
      window.gtag('event', 'page_view', {
        page_title: title,
        page_location: url
      });
    }

    // Meta Pixel (Handled by init script for first load, but usually frameworks need manual trigger for SPA navigations)
    if (config.enableMeta && window.fbq) {
      window.fbq('track', 'PageView');
    }

    // TikTok Pixel
    if (config.enableTikTok && window.ttq) {
      window.ttq.page();
    }
  }

  /**
   * Tracks a standard event (Search, ViewContent, etc.)
   * @param eventName Internal event name
   * @param params Additional metadata
   */
  trackEvent(eventName: 'Search' | 'ViewContent' | 'CountrySelected' | 'OutboundClick' | 'CouponCopied' | 'DealActivated' | 'Lead', params: any = {}) {
    const config = this.dataService.trackingConfig();

    // 1. Google Analytics 4 Mapping
    if (config.enableGA4 && window.gtag) {
      let gaEventName = eventName.toLowerCase();
      // Map to standard GA4 events where possible
      if (eventName === 'Search') gaEventName = 'search';
      if (eventName === 'ViewContent') gaEventName = 'view_item';
      if (eventName === 'Lead') gaEventName = 'generate_lead';
      
      window.gtag('event', gaEventName, params);
    }

    // 2. Meta Pixel Mapping
    if (config.enableMeta && window.fbq) {
      if (eventName === 'Search') window.fbq('track', 'Search', { search_string: params.search_term });
      else if (eventName === 'ViewContent') window.fbq('track', 'ViewContent', params);
      else if (eventName === 'Lead') window.fbq('track', 'Lead', params);
      else if (['OutboundClick', 'CouponCopied', 'DealActivated'].includes(eventName)) {
        // These are custom conversions usually
        window.fbq('trackCustom', eventName, params);
      } else {
         window.fbq('trackCustom', eventName, params);
      }
    }

    // 3. TikTok Pixel Mapping
    if (config.enableTikTok && window.ttq) {
      if (eventName === 'Search') window.ttq.track('Search', { query: params.search_term });
      else if (eventName === 'ViewContent') window.ttq.track('ViewContent', params);
      else if (['CouponCopied', 'DealActivated', 'OutboundClick'].includes(eventName)) {
         // TikTok uses 'ClickButton' or 'SubmitForm' often, but standard mapping:
         window.ttq.track('ClickButton', params); 
      }
      else window.ttq.track(eventName, params);
    }

    // 4. Google Ads Conversion (Specific Logic)
    if (config.enableGoogleAds && window.gtag) {
      // Conversion events usually require a specific Send_To label like 'AW-123456/AbCdEfGhIj'
      // Since we don't have granular labels per event in this generic service, 
      // we usually rely on GA4 import for Ads. 
      // However, if we had a specific mapping logic, it would go here.
    }
  }

  /**
   * Tracks a primary conversion (Affiliate Click / Coupon Copy)
   */
  trackConversion(type: 'coupon' | 'deal', couponData: any) {
    const params = {
      coupon_id: couponData.id,
      coupon_title: couponData.title,
      store_name: couponData.storeName,
      value: couponData.discountValue, // Optional estimate
      currency: 'USD' // Or dynamic based on country
    };
    
    // Fire generic event
    this.trackEvent(type === 'coupon' ? 'CouponCopied' : 'DealActivated', params);
    
    // Fire specific conversion event for Ads (OutboundClick)
    this.trackEvent('OutboundClick', { ...params, destination: couponData.affiliateLink });
  }
}