import { Injectable, signal, computed, WritableSignal } from '@angular/core';
import { initializeApp, FirebaseApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, addDoc, updateDoc, deleteDoc, writeBatch, Firestore, query, where, limit } from 'firebase/firestore';

// --- New SEO Interface ---
export interface SeoConfig {
  metaTitle: string;
  metaDescription: string;
  slug?: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonicalUrl?: string;
  noIndex?: boolean;
}

// --- Tracking Interface ---
export interface TrackingConfig {
  ga4MeasurementId: string;
  googleAdsConversionId: string;
  metaPixelId: string;
  tiktokPixelId: string;
  enableGA4: boolean;
  enableGoogleAds: boolean;
  enableMeta: boolean;
  enableTikTok: boolean;
}

// --- Social Media Interface ---
export interface SocialConfig {
  facebook: string;
  twitter: string;
  instagram: string;
  youtube: string;
  tiktok: string;
  snapchat: string;
  upscrolled: string; 
}

// --- Rule Engine Interfaces ---
export interface RuleCondition {
  field: 'country' | 'storeId' | 'status' | 'type' | 'category' | 'views' | 'clicks' | 'storeOffersCount' | 'affiliateStatus'; 
  operator: 'eq' | 'neq' | 'contains' | 'gt' | 'lt';
  value: string | number; 
}

export interface RuleAction {
  type: 'visible' | 'featured' | 'suppressSchema' | 'badge';
  value: boolean | string;
}

export interface Rule {
  id: string;
  name: string;
  scope: 'global' | 'country' | 'store'; 
  priority: number; // Higher number = Higher priority (Runs last)
  isActive: boolean;
  conditions: RuleCondition[];
  actions: RuleAction[];
}

// --- Category Interface ---
export interface Category {
  id: string;
  name: string;
  icon?: string; 
  slug: string;
  type?: 'store' | 'blog';
  parentId?: string; // For hierarchy (e.g., KSA Fashion -> Saudi Coupons)
  countryCode?: string; // To filter categories by country context
}

export interface Country {
  id: string;
  code: string;
  name: string;
  currency: string;
  introTitle: string;
  introDesc: string;
  seo?: SeoConfig;
}

export interface Slide {
  id: string;
  image: string;
  title?: string; 
  description?: string; 
  linkUrl?: string; 
  countryCode?: string; 
  countryCodes?: string[]; 
}

export interface AdBanner {
  id: string;
  type?: 'image' | 'html';
  htmlContent?: string;
  imageUrl?: string;
  linkUrl?: string;
  altText: string;
  isActive: boolean;
  order: number;
  countryCodes?: string[]; 
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  logoUrl: string;
  storeUrl?: string; 
  countryCodes: string[];
  description: string;
  longDescription: string;
  longDescriptions?: { [countryCode: string]: string };
  shippingInfo: string;
  returnPolicy: string;
  category?: string; 
  isActive?: boolean; 
  seo?: SeoConfig;
  countrySeo?: { [countryCode: string]: SeoConfig };
}

export interface Coupon {
  id: string;
  storeId: string;
  countryCodes: string[]; 
  countryCode?: string; 
  type: 'coupon' | 'deal';
  code?: string;
  title: string;
  description: string;
  discountValue: string;
  expiryDate?: string; 
  isActive?: boolean; 
  usedCount: number;
  viewCount?: number;
  votesUp: number;
  votesDown: number;
  isExclusive?: boolean;
  isVerified?: boolean;
  affiliateLink?: string;
  affiliateStatus?: 'active' | 'broken';
  categories: string[];
  imageUrl?: string;
  
  // Runtime property for Rule Engine (not saved to DB)
  _ruleOverrides?: {
    visible?: boolean;
    featured?: boolean;
    suppressSchema?: boolean;
    badge?: string;
  };
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface BlogPost {
  id: string;
  status: 'published' | 'draft';
  title: string;
  slug: string;
  image: string;
  excerpt: string;
  content: string;
  date: string;
  updatedAt?: string;
  author: string;
  countryCodes: string[];
  category: string;
  tags?: string[];
  
  // Content-to-Commerce Integration
  autoLink?: boolean;          // New: Enable automatic keyword linking
  manualStoreIds?: string[];   // New: Renamed from relatedStoreIds for clarity (Manual override)
  manualCouponIds?: string[];  // New: Specific coupons pinned to this article
  
  // Deprecated but kept for migration if needed, though we prefer manualStoreIds now
  relatedStoreIds?: string[]; 

  faq?: FAQItem[];
  seo?: SeoConfig;
  countrySeo?: { [countryCode: string]: SeoConfig };
}

const firebaseConfig = {
  apiKey: "AIzaSyCb_1udeLLcc79DI6a9X_z5P6BJhj5x1WM",
  authDomain: "wafer-214c9.firebaseapp.com",
  projectId: "wafer-214c9",
  storageBucket: "wafer-214c9.firebasestorage.app",
  messagingSenderId: "27124371790",
  appId: "1:27124371790:web:48d82daf5d55c768660e1f",
  measurementId: "G-YSC24074S4"
};

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private app: FirebaseApp;
  private db: Firestore;

  // --- Signals ---
  readonly countries = signal<Country[]>([]);
  readonly categories = signal<Category[]>([]); 
  readonly slides = signal<Slide[]>([]);
  readonly adBanners = signal<AdBanner[]>([]); 
  readonly stores = signal<Store[]>([]);
  readonly coupons = signal<Coupon[]>([]);
  readonly rules = signal<Rule[]>([]); 
  readonly blogPosts = signal<BlogPost[]>([]);
  readonly selectedCountryCode = signal<string | null>(null);
  
  readonly trackingConfig = signal<TrackingConfig>({
    ga4MeasurementId: '', googleAdsConversionId: '', metaPixelId: '', tiktokPixelId: '',
    enableGA4: true, enableGoogleAds: true, enableMeta: true, enableTikTok: true
  });

  readonly socialConfig = signal<SocialConfig>({
    facebook: '', twitter: '', instagram: '', youtube: '', tiktok: '', snapchat: '', upscrolled: '' 
  });
  
  private readonly _admins = signal<any[]>([]);

  // Debug Flag for Rule Engine
  private debugRules = true; 

  constructor() {
    this.app = initializeApp(firebaseConfig);
    this.db = getFirestore(this.app);
    this.loadAllData();
  }

  // --- Computed Signals ---
  readonly currentCountry = computed(() =>
    this.countries().find(c => c.code === this.selectedCountryCode())
  );
  
  readonly currentCountryStores = computed(() => {
    const code = this.selectedCountryCode();
    if (!code) return [];
    return this.stores().filter(s => s.countryCodes.includes(code) && s.isActive !== false);
  });

  // --- Rule Engine Evaluation Logic ---
  readonly currentCountryCoupons = computed(() => {
    const code = this.selectedCountryCode();
    if (!code) return [];
    
    const rawCoupons = this.coupons();
    
    // 1. Sort Rules Ascending (Low -> High)
    const activeRules = this.rules()
        .filter(r => r.isActive)
        .sort((a, b) => a.priority - b.priority);
    
    // Get IDs of active stores
    const activeStoreIds = new Set(this.stores()
      .filter(s => s.isActive !== false)
      .map(s => s.id));

    // Base Filter (Country & Active Store)
    let countryCoupons = rawCoupons.filter(c => 
      c.countryCodes && 
      c.countryCodes.includes(code) && 
      c.isActive !== false &&
      activeStoreIds.has(c.storeId)
    );

    // Context Pre-calculation for Rule Engine (e.g., counts per store)
    const storeCounts = new Map<string, number>();
    countryCoupons.forEach(c => {
       storeCounts.set(c.storeId, (storeCounts.get(c.storeId) || 0) + 1);
    });

    // Apply Rules
    const result = countryCoupons.map(coupon => {
        // Clone to avoid mutating original state signal
        const processedCoupon: Coupon = { ...coupon, _ruleOverrides: {} };
        const overrides = processedCoupon._ruleOverrides!;

        // Default values
        overrides.visible = true;
        overrides.featured = coupon.isExclusive;
        overrides.suppressSchema = false;

        // Stack Rules
        for (const rule of activeRules) {
           const isMatch = this.evaluateRule(rule, processedCoupon, code, { storeCounts });
           if (isMatch) {
              // Apply Actions (Merge with existing overrides)
              rule.actions.forEach(action => {
                 if (action.type === 'visible') overrides.visible = action.value as boolean;
                 if (action.type === 'featured') overrides.featured = action.value as boolean;
                 if (action.type === 'suppressSchema') overrides.suppressSchema = action.value as boolean;
                 if (action.type === 'badge') overrides.badge = String(action.value);
              });

              if (this.debugRules && rule.name.includes('Test')) {
                 console.log(`[RuleEngine] Applied '${rule.name}' to ${coupon.title}`, overrides);
              }
           }
        }
        return processedCoupon;
    }).filter(c => c._ruleOverrides?.visible !== false); // Remove hidden coupons

    return result;
  });

  /**
   * Public evaluation method (used by Computed Signal AND Admin Preview)
   */
  public evaluateRule(rule: Rule, coupon: Coupon, currentCountryCode: string | null, context?: { storeCounts?: Map<string, number> }): boolean {
     // 1. Scope Check
     if (rule.scope === 'country' && (!currentCountryCode || (coupon.countryCode && coupon.countryCode !== currentCountryCode))) {
        // Simple scope check: if rule is country-scoped, we expect to be in a country context
     }
     
     if (rule.scope === 'store') {
        // Just a logical grouping, storeId condition handles logic
     }

     // 2. Conditions Check (AND logic)
     return rule.conditions.every(condition => {
        let actualValue: any;
        
        switch (condition.field) {
           case 'country': 
              actualValue = currentCountryCode; 
              break;
           case 'storeId': 
              actualValue = coupon.storeId; 
              break;
           case 'type': 
              actualValue = coupon.type || (coupon.code ? 'coupon' : 'deal'); 
              break;
           case 'category':
              return coupon.categories && coupon.categories.some(c => 
                  condition.operator === 'eq' ? c === condition.value : c.includes(String(condition.value))
              );
           case 'views':
              actualValue = coupon.viewCount || 0;
              break;
           case 'clicks':
              actualValue = coupon.usedCount || 0;
              break;
           case 'affiliateStatus':
              actualValue = coupon.affiliateStatus || 'active';
              break;
           case 'storeOffersCount':
              actualValue = context?.storeCounts?.get(coupon.storeId) || 0;
              break;
           case 'status':
              if (condition.value === 'expired') {
                 if (!coupon.expiryDate) return false; 
                 const exp = new Date(coupon.expiryDate);
                 const now = new Date();
                 now.setHours(0,0,0,0);
                 return exp < now; 
              }
              return true; 
           default: 
              return false;
        }

        // Evaluate Operator
        // Convert numbers for comparison if needed
        if (condition.operator === 'eq') return String(actualValue) === String(condition.value);
        if (condition.operator === 'neq') return String(actualValue) !== String(condition.value);
        if (condition.operator === 'contains') return String(actualValue).includes(String(condition.value));
        if (condition.operator === 'gt') return Number(actualValue) > Number(condition.value);
        if (condition.operator === 'lt') return Number(actualValue) < Number(condition.value);
        
        return false;
     });
  }

  readonly currentCountryBlogPosts = computed(() => {
    const code = this.selectedCountryCode();
    
    // Get all published posts
    const publishedPosts = this.blogPosts().filter(p => p.status === 'published');
    
    if (!code) return publishedPosts;

    // Filter by Country safely
    return publishedPosts.filter(p => {
      // Safety check: Ensure countryCodes is an array (handle undefined/null from legacy data)
      const postCountries = Array.isArray(p.countryCodes) ? p.countryCodes : [];
      return postCountries.length === 0 || postCountries.includes(code);
    });
  });

  // --- Data Loading ---
  private async loadAllData() {
    // 1. Force check for missing countries (Updates existing DBs)
    await this.ensureCountries(); 
    // 2. Load Countries Signal
    await this.loadAndSeedCollection('countries', this.countries, async() => {}); 

    // 3. Force check for missing categories (Updates existing DBs)
    await this.ensureGccCategories();
    // 4. Load Categories Signal
    await this.loadAndSeedCollection('categories', this.categories, async() => {});

    // 5. Load/Update Stores & Others
    await this.loadAndSeedCollection('stores', this.stores, this._seedStores);
    await this.ensureSpecificStores(); // This will run after loading existing stores
    await this.loadAndSeedCollection('coupons', this.coupons, this._seedCoupons);
    await this.loadAndSeedCollection('rules', this.rules, this._seedRules); 
    await this.loadAndSeedCollection('slides', this.slides, this._seedSlides);
    await this.loadAndSeedCollection('adBanners', this.adBanners, this._seedAdBanners);
    await this.loadAndSeedCollection('blogPosts', this.blogPosts, this._seedBlogPosts);
    await this.loadAndSeedCollection('admins', this._admins, this._seedAdmins);
    await this.loadTrackingConfig(); 
    await this.loadSocialConfig();
  }

  // --- Country Logic (Enhanced) ---
  
  /**
   * Sets the current country and persists it to LocalStorage
   */
  setCountry(code: string) { 
    this.selectedCountryCode.set(code); 
    if (code) {
      localStorage.setItem('user_country', code);
    }
  }

  /**
   * Detects user country based on:
   * 1. LocalStorage (Explicit preference)
   * 2. Browser Locale (navigator.language)
   * 3. IP Geolocation (Fallback)
   */
  async detectUserCountry(): Promise<string | null> {
    // 1. Saved Preference
    const saved = localStorage.getItem('user_country');
    const available = this.countries();
    
    // Note: If countries signal is empty (loading), this might fail.
    // It's recommended to call this after data is loaded or in an effect.
    if (saved && available.some(c => c.code === saved)) {
      return saved;
    }

    // 2. Browser Locale (e.g. 'ar-SA' -> 'sa')
    if (navigator.languages) {
        for (const lang of navigator.languages) {
            const parts = lang.split('-');
            if (parts.length > 1) {
                const countryCode = parts[1].toLowerCase();
                if (available.some(c => c.code === countryCode)) {
                    return countryCode;
                }
            }
        }
    } else if (navigator.language) {
        const parts = navigator.language.split('-');
        if (parts.length > 1) {
            const countryCode = parts[1].toLowerCase();
            if (available.some(c => c.code === countryCode)) {
                return countryCode;
            }
        }
    }

    // 3. IP Geolocation (Fallback) - Using geojs.io (Free, CORS friendly)
    try {
        const response = await fetch('https://get.geojs.io/v1/ip/country.json');
        const data = await response.json();
        // geojs returns 'country' as 2-letter ISO code (e.g., 'SA', 'US')
        const ipCountry = data.country ? data.country.toLowerCase() : null;
        
        if (ipCountry && available.some(c => c.code === ipCountry)) {
            return ipCountry;
        }
    } catch (e) {
        console.warn('Geo detection failed', e);
    }

    return null;
  }

  // --- Rule CRUD ---
  async addRule(data: Omit<Rule, 'id'>): Promise<void> {
     const docRef = await addDoc(collection(this.db, 'rules'), data);
     this.rules.update(list => [...list, { ...data, id: docRef.id }]);
  }
  async updateRule(id: string, data: Partial<Rule>): Promise<void> {
     await updateDoc(doc(this.db, 'rules', id), data);
     this.rules.update(list => list.map(r => r.id === id ? { ...r, ...data } : r));
  }
  async deleteRule(id: string): Promise<void> {
     await deleteDoc(doc(this.db, 'rules', id));
     this.rules.update(list => list.filter(r => r.id !== id));
  }
  
  // Explicitly public method to force seed defaults if missing
  async restoreDefaultRules(): Promise<void> {
    const rulesToSeed: Omit<Rule, 'id'>[] = [
       { name: 'Hide Expired Coupons', priority: 100, scope: 'global', isActive: true, conditions: [{ field: 'status', operator: 'eq', value: 'expired' }], actions: [{ type: 'visible', value: false }, { type: 'suppressSchema', value: true }] },
       { name: 'Low Engagement SEO Fix', priority: 65, scope: 'global', isActive: true, conditions: [{ field: 'views', operator: 'gt', value: 100 }, { field: 'clicks', operator: 'lt', value: 3 }], actions: [{ type: 'suppressSchema', value: true }] },
       { name: 'Feature Noon in KSA', priority: 60, scope: 'country', isActive: true, conditions: [{ field: 'country', operator: 'eq', value: 'sa' }, { field: 'storeId', operator: 'contains', value: 'noon' }], actions: [{ type: 'featured', value: true }] },
       { name: 'Badge Deals Without Code', priority: 55, scope: 'global', isActive: true, conditions: [{ field: 'type', operator: 'eq', value: 'deal' }], actions: [{ type: 'badge', value: 'بدون كود' }] },
       { name: 'Schema Throttling > 3 Offers', priority: 50, scope: 'store', isActive: true, conditions: [{ field: 'storeOffersCount', operator: 'gt', value: 3 }], actions: [{ type: 'suppressSchema', value: true }] },
       { name: 'Hide Broken Affiliate Links', priority: 110, scope: 'global', isActive: true, conditions: [{ field: 'affiliateStatus', operator: 'eq', value: 'broken' }], actions: [{ type: 'visible', value: false }, { type: 'suppressSchema', value: true }] }
    ];

    const currentRules = this.rules();
    const batch = writeBatch(this.db);
    let addedCount = 0;

    rulesToSeed.forEach(seedRule => {
       const exists = currentRules.some(r => r.name === seedRule.name);
       if (!exists) {
          const docRef = doc(collection(this.db, 'rules'));
          batch.set(docRef, seedRule);
          addedCount++;
       }
    });

    if (addedCount > 0) {
       await batch.commit();
       const snap = await getDocs(collection(this.db, 'rules'));
       this.rules.set(snap.docs.map(d => ({ ...d.data(), id: d.id } as Rule)));
    }
  }
  
  private _seedRules = async () => { await this.restoreDefaultRules(); }
  async cleanupDuplicateCountries(): Promise<number> { return 0; }
  private async loadTrackingConfig() { 
    try { const snap = await getDocs(collection(this.db, 'config')); if (!snap.empty) this.trackingConfig.set(snap.docs[0].data() as TrackingConfig); } catch (e) { console.error(e); }
  }
  async saveTrackingConfig(config: TrackingConfig) {
    const q = query(collection(this.db, 'config'), limit(1));
    const snap = await getDocs(q);
    if (!snap.empty) await updateDoc(snap.docs[0].ref, config as any);
    else await addDoc(collection(this.db, 'config'), config);
    this.trackingConfig.set(config);
  }
  private async loadSocialConfig() { 
     try { const snap = await getDocs(collection(this.db, 'social_config')); if (!snap.empty) this.socialConfig.set(snap.docs[0].data() as SocialConfig); } catch (e) { console.error(e); }
  }
  async saveSocialConfig(config: SocialConfig) {
     const q = query(collection(this.db, 'social_config'), limit(1));
     const snap = await getDocs(q);
     if (!snap.empty) await updateDoc(snap.docs[0].ref, config as any);
     else await addDoc(collection(this.db, 'social_config'), config);
     this.socialConfig.set(config);
  }

  private async loadAndSeedCollection<T extends { id: string }>(collectionName: string, signal: WritableSignal<T[]>, seeder: () => Promise<void>) {
    try {
      const collRef = collection(this.db, collectionName);
      const currentSnapshot = await getDocs(collRef);
      if (currentSnapshot.empty) {
        await seeder();
        const newSnapshot = await getDocs(collRef);
        signal.set(newSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as T)));
      } else {
        let currentData = currentSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as T));
        if (collectionName === 'countries') {
           // Dedup in memory just in case
           const seen = new Set();
           currentData = currentData.filter((item: any) => !seen.has(item.code) && seen.add(item.code));
        }
        signal.set(currentData);
      }
    } catch (error) { console.error(`Error loading ${collectionName}`, error); }
  }

  getStoreBySlug = (slug: string) => computed(() => this.stores().find(s => s.slug === slug && s.isActive !== false));
  getPostBySlug = (slug: string) => computed(() => this.blogPosts().find(p => p.slug === slug));
  
  getCouponsForStore = (storeId: string, countryCode: string) => computed(() => {
    return this.currentCountryCoupons().filter(c => c.storeId === storeId);
  });

  async verifyCredentials(u: string, p: string): Promise<boolean> { 
      const admin = this._admins().find(a => a.username === u && a.password === p);
      return !!admin;
  }
  
  // CRUD Wrappers
  async addCategory(d: any) { await addDoc(collection(this.db, 'categories'), d); await this.loadAndSeedCollection('categories', this.categories, async()=>{}); }
  async updateCategory(id: string, d: any) { await updateDoc(doc(this.db, 'categories', id), d); this.categories.update(l => l.map(c => c.id===id?{...c,...d}:c)); }
  async deleteCategory(id: string) { await deleteDoc(doc(this.db, 'categories', id)); this.categories.update(l => l.filter(c => c.id!==id)); }

  // --- NEW: Category Reset Logic ---
  async restoreDefaultCategories(): Promise<void> {
    const snapshot = await getDocs(collection(this.db, 'categories'));
    const batch = writeBatch(this.db);
    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit(); 
    await this._seedBaseCategories();
    await this.ensureGccCategories();
    await this.loadAndSeedCollection('categories', this.categories, async()=>{});
  }

  async addStore(d: any) { await addDoc(collection(this.db, 'stores'), d); await this.loadAndSeedCollection('stores', this.stores, async()=>{}); }
  async updateStore(id: string, d: any) { await updateDoc(doc(this.db, 'stores', id), d); this.stores.update(l => l.map(s => s.id===id?{...s,...d}:s)); }
  async toggleStoreStatus(id: string, s: boolean|undefined) { await this.updateStore(id, {isActive: s===false}); }
  async deleteStore(id: string) { await deleteDoc(doc(this.db, 'stores', id)); this.stores.update(l => l.filter(s => s.id!==id)); }

  async addCoupon(d: any) { await addDoc(collection(this.db, 'coupons'), d); await this.loadAndSeedCollection('coupons', this.coupons, async()=>{}); }
  async updateCoupon(id: string, d: any) { await updateDoc(doc(this.db, 'coupons', id), d); this.coupons.update(l => l.map(c => c.id===id?{...c,...d}:c)); }
  async toggleCouponStatus(id: string, s: boolean|undefined) { await this.updateCoupon(id, {isActive: s===false}); }
  async deleteCoupon(id: string) { await deleteDoc(doc(this.db, 'coupons', id)); this.coupons.update(l => l.filter(c => c.id!==id)); }
  async incrementUsage(id: string) { 
      this.coupons.update(list => list.map(c => c.id === id ? { ...c, usedCount: c.usedCount + 1 } : c));
      try { await updateDoc(doc(this.db, 'coupons', id), { usedCount: 9999 }); } catch(e) {} // Sim
  }
  async incrementView(id: string) { this.coupons.update(list => list.map(c => c.id === id ? { ...c, viewCount: (c.viewCount || 0) + 1 } : c)); }
  async vote(id: string, t: 'up'|'down') { }

  async addSlide(d: any) { await addDoc(collection(this.db, 'slides'), d); await this.loadAndSeedCollection('slides', this.slides, async()=>{}); }
  async updateSlide(id: string, d: any) { await updateDoc(doc(this.db, 'slides', id), d); this.slides.update(l => l.map(s => s.id===id?{...s,...d}:s)); }
  async deleteSlide(id: string) { await deleteDoc(doc(this.db, 'slides', id)); this.slides.update(l => l.filter(s => s.id!==id)); }
  
  async addAdBanner(d: any) { await addDoc(collection(this.db, 'adBanners'), d); await this.loadAndSeedCollection('adBanners', this.adBanners, async()=>{}); }
  async updateAdBanner(id: string, d: any) { await updateDoc(doc(this.db, 'adBanners', id), d); this.adBanners.update(l => l.map(a => a.id===id?{...a,...d}:a)); }
  async deleteAdBanner(id: string) { await deleteDoc(doc(this.db, 'adBanners', id)); this.adBanners.update(l => l.filter(a => a.id!==id)); }

  async addBlogPost(d: any) { await addDoc(collection(this.db, 'blogPosts'), d); await this.loadAndSeedCollection('blogPosts', this.blogPosts, async()=>{}); }
  async updateBlogPost(id: string, d: any) { await updateDoc(doc(this.db, 'blogPosts', id), d); this.blogPosts.update(l => l.map(p => p.id===id?{...p,...d}:p)); }
  async deleteBlogPost(id: string) { await deleteDoc(doc(this.db, 'blogPosts', id)); this.blogPosts.update(l => l.filter(p => p.id!==id)); }

  // --- FORCE UPDATE LOGIC FOR COUNTRIES ---
  private async ensureCountries() {
    const countriesRef = collection(this.db, 'countries');
    const snapshot = await getDocs(countriesRef);
    const existingCodes = new Set(snapshot.docs.map(d => d.data()['code']));
    const batch = writeBatch(this.db);
    let hasUpdates = false;

    const targetCountries = [
      { code: 'sa', name: 'السعودية', currency: 'SAR', introTitle: 'كوبونات السعودية', introDesc: 'أقوى العروض في المملكة' },
      { code: 'ae', name: 'الإمارات', currency: 'AED', introTitle: 'كوبونات الإمارات', introDesc: 'خصومات دبي وأبوظبي' },
      { code: 'eg', name: 'مصر', currency: 'EGP', introTitle: 'كوبونات مصر', introDesc: 'أحدث عروض المتاجر المصرية' },
      { code: 'kw', name: 'الكويت', currency: 'KWD', introTitle: 'كوبونات الكويت', introDesc: 'أحدث العروض في الكويت' },
      { code: 'qa', name: 'قطر', currency: 'QAR', introTitle: 'كوبونات قطر', introDesc: 'عروض وتخفيضات الدوحة' },
      { code: 'bh', name: 'البحرين', currency: 'BHD', introTitle: 'كوبونات البحرين', introDesc: 'أقوى الخصومات في البحرين' },
      { code: 'om', name: 'عمان', currency: 'OMR', introTitle: 'كوبونات عمان', introDesc: 'عروض مسقط والسلطنة' }
    ];

    targetCountries.forEach(c => {
      if (!existingCodes.has(c.code)) {
        const newDoc = doc(countriesRef);
        batch.set(newDoc, c);
        hasUpdates = true;
      }
    });

    if (hasUpdates) await batch.commit();
  }

  // Legacy Seeder (Keep for reference or reset)
  private _seedCountries = async () => {};

  // --- CATEGORIES SEEDING ---
  private _seedCategories = async () => {
     await this._seedBaseCategories();
     await this.ensureGccCategories();
  };

  private async _seedBaseCategories() {
    const batch = writeBatch(this.db);
    const catsRef = collection(this.db, 'categories');

    // SA, AE, EG Parents & Children (Simplified re-run check skipped here, relying on reset/ensure)
    // For simplicity, this function is mostly used by Reset Categories.
    const saParent = doc(catsRef);
    batch.set(saParent, { name: 'كوبونات السعودية', slug: 'saudi-coupons', icon: '🇸🇦', countryCode: 'sa', type: 'blog' });
    const aeParent = doc(catsRef);
    batch.set(aeParent, { name: 'كوبونات الإمارات', slug: 'uae-coupons', icon: '🇦🇪', countryCode: 'ae', type: 'blog' });
    const egParent = doc(catsRef);
    batch.set(egParent, { name: 'كوبونات مصر', slug: 'egypt-coupons', icon: '🇪🇬', countryCode: 'eg', type: 'blog' });

    // Store Categories
    const genericCats = [
       { name: 'أزياء', slug: 'fashion', icon: '👗', type: 'store' },
       { name: 'إلكترونيات', slug: 'electronics', icon: '💻', type: 'store' },
       { name: 'عطور', slug: 'perfumes', icon: '🌸', type: 'store' },
       { name: 'جمال وعناية', slug: 'beauty', icon: '💄', type: 'store' },
       { name: 'منزل ومطبخ', slug: 'home', icon: '🏠', type: 'store' },
       { name: 'سوبرماركت', slug: 'grocery', icon: '🛒', type: 'store' },
       { name: 'سفر وحجوزات', slug: 'travel', icon: '✈️', type: 'store' }
    ];
    genericCats.forEach(c => batch.set(doc(catsRef), c));
    await batch.commit();
  }

  private async ensureGccCategories() {
     // Check if GCC categories exist by checking one key slug
     const q = query(collection(this.db, 'categories'), where('slug', '==', 'kuwait-coupons'));
     const snap = await getDocs(q);
     if (!snap.empty) return; // Already exists

     const batch = writeBatch(this.db);
     const catsRef = collection(this.db, 'categories');

     // KW
     const kwParent = doc(catsRef);
     batch.set(kwParent, { name: 'كوبونات الكويت', slug: 'kuwait-coupons', icon: '🇰🇼', countryCode: 'kw', type: 'blog' });
     const kwSubs = [
      { name: 'أفضل مواقع التسوق', slug: 'kw-shopping-guide', icon: '🏆' },
      { name: 'أزياء وموضة', slug: 'kw-fashion-deals', icon: '👗' },
      { name: 'إلكترونيات', slug: 'kw-electronics-offers', icon: '📱' },
      { name: 'جمال وعطور', slug: 'kw-beauty-offers', icon: '💄' },
      { name: 'عروض حصرية', slug: 'kw-daily-codes', icon: '🏷️' }
     ];
     kwSubs.forEach(c => batch.set(doc(catsRef), { ...c, parentId: kwParent.id, countryCode: 'kw', type: 'blog' }));

     // QA
     const qaParent = doc(catsRef);
     batch.set(qaParent, { name: 'كوبونات قطر', slug: 'qatar-coupons', icon: '🇶🇦', countryCode: 'qa', type: 'blog' });
     const qaSubs = [
      { name: 'دليل التسوق', slug: 'qa-shopping-guide', icon: '🏆' },
      { name: 'أزياء فاخرة', slug: 'qa-fashion-deals', icon: '👗' },
      { name: 'إلكترونيات', slug: 'qa-electronics-offers', icon: '📱' },
      { name: 'جمال', slug: 'qa-beauty-offers', icon: '💄' }
     ];
     qaSubs.forEach(c => batch.set(doc(catsRef), { ...c, parentId: qaParent.id, countryCode: 'qa', type: 'blog' }));

     // BH
     const bhParent = doc(catsRef);
     batch.set(bhParent, { name: 'كوبونات البحرين', slug: 'bahrain-coupons', icon: '🇧🇭', countryCode: 'bh', type: 'blog' });
     const bhSubs = [
      { name: 'تسوق اونلاين', slug: 'bh-shopping-guide', icon: '🏆' },
      { name: 'ملابس', slug: 'bh-fashion-deals', icon: '👗' },
      { name: 'عطور', slug: 'bh-beauty-offers', icon: '🌸' }
     ];
     bhSubs.forEach(c => batch.set(doc(catsRef), { ...c, parentId: bhParent.id, countryCode: 'bh', type: 'blog' }));

     // OM
     const omParent = doc(catsRef);
     batch.set(omParent, { name: 'كوبونات عمان', slug: 'oman-coupons', icon: '🇴🇲', countryCode: 'om', type: 'blog' });
     const omSubs = [
      { name: 'مواقع تسوق', slug: 'om-shopping-guide', icon: '🏆' },
      { name: 'أزياء', slug: 'om-fashion-deals', icon: '👗' },
      { name: 'إلكترونيات', slug: 'om-electronics-offers', icon: '📱' }
     ];
     omSubs.forEach(c => batch.set(doc(catsRef), { ...c, parentId: omParent.id, countryCode: 'om', type: 'blog' }));

     await batch.commit();
  }

  private async ensureSpecificStores() {
    // 1. Get current list of stores (from Signal which is populated by loadAndSeedCollection)
    const existingSlugs = new Set(this.stores().map(s => s.slug));
    const batch = writeBatch(this.db);
    let addedCount = 0;
    const siteLogo = 'https://placehold.co/1200x630/1d4ed8/ffffff?text=Rukn+Al+Coupons';

    // Updated Country Codes to include GCC (kw, qa, bh, om) for relevant regional stores
    const allGcc = ['sa', 'ae', 'kw', 'qa', 'bh', 'om'];
    const majorRegional = ['sa', 'ae', 'eg', 'kw', 'qa', 'bh', 'om'];

    const newStores = [
        { 
          name: 'يوباي', 
          slug: 'ubuy', 
          category: 'electronics', 
          logoUrl: 'https://picsum.photos/100/100?random=101', 
          countryCodes: majorRegional,
          description: 'تسوق عالمي من أمريكا وبريطانيا يصلك لباب بيتك.',
          longDescription: '<p>يوباي هو وجهتك الأولى للتسوق من المتاجر العالمية.</p>',
          storeUrl: 'https://www.ubuy.com',
          shippingInfo: 'شحن دولي سريع',
          returnPolicy: 'إرجاع خلال 14 يوم',
          isActive: true
        },
        { 
          name: 'مجوهرات داماس', 
          slug: 'damas', 
          category: 'fashion', 
          logoUrl: 'https://picsum.photos/100/100?random=102', 
          countryCodes: allGcc,
          description: 'أرقى المجوهرات والساعات الفاخرة.',
          longDescription: '<p>تشكيلة واسعة من الذهب والألماس.</p>',
          storeUrl: 'https://www.damasjewellery.com',
          shippingInfo: 'توصيل آمن ومؤمن',
          returnPolicy: 'سياسة استبدال مرنة',
          isActive: true
        },
        { 
          name: 'إيس', 
          slug: 'ace', 
          category: 'home', 
          logoUrl: 'https://picsum.photos/100/100?random=103', 
          countryCodes: ['sa', 'ae'],
          description: 'كل ما تحتاجه لتحسين منزلك وحديقتك.',
          longDescription: '<p>أدوات منزلية، أثاث خارجي، ومعدات يدوية.</p>',
          storeUrl: 'https://www.aceuae.com',
          shippingInfo: 'توصيل وتركيب',
          returnPolicy: 'إرجاع سهل',
          isActive: true
        },
        { 
          name: 'ماج', 
          slug: 'maje', 
          category: 'fashion', 
          logoUrl: 'https://picsum.photos/100/100?random=104', 
          countryCodes: ['sa', 'ae', 'kw'],
          description: 'أزياء باريسية أنيقة وعصرية.',
          longDescription: '<p>ملابس نسائية فاخرة بتصاميم فريدة.</p>',
          storeUrl: 'https://www.maje.ae',
          shippingInfo: 'شحن مجاني للطلبات المؤهلة',
          returnPolicy: 'إرجاع مجاني',
          isActive: true
        },
        { 
          name: 'ديفاكتو', 
          slug: 'defacto', 
          category: 'fashion', 
          logoUrl: 'https://picsum.photos/100/100?random=105', 
          countryCodes: ['eg', 'sa'],
          description: 'موضة بأسعار معقولة للجميع.',
          longDescription: '<p>ملابس مريحة وعملية للكبار والأطفال.</p>',
          storeUrl: 'https://www.defacto.com',
          shippingInfo: 'توصيل سريع',
          returnPolicy: 'إرجاع خلال 30 يوم',
          isActive: true
        },
        { 
          name: 'دكتور نيوترشن', 
          slug: 'doctor-nutrition', 
          category: 'beauty', 
          logoUrl: 'https://picsum.photos/100/100?random=106', 
          countryCodes: allGcc,
          description: 'مكملات غذائية وحلول صحية.',
          longDescription: '<p>منتجات التنحيف، فيتامينات، وأغذية صحية.</p>',
          storeUrl: 'https://www.drnutrition.com',
          shippingInfo: 'توصيل مبرد عند الحاجة',
          returnPolicy: 'لا يوجد إرجاع للمكملات',
          isActive: true
        },
        { 
          name: '800 فلاورز', 
          slug: '800-flowers', 
          category: 'home', 
          logoUrl: 'https://picsum.photos/100/100?random=107', 
          countryCodes: ['ae', 'sa'],
          description: 'توصيل باقات ورد وهدايا في نفس اليوم.',
          longDescription: '<p>زهور طازجة، كيك، وشوكولاتة لكل المناسبات.</p>',
          storeUrl: 'https://www.800flower.ae',
          shippingInfo: 'توصيل في نفس اليوم',
          returnPolicy: 'ضمان النضارة',
          isActive: true
        },
        { 
          name: 'الميثالي', 
          slug: 'almaithaly', 
          category: 'home', 
          logoUrl: 'https://picsum.photos/100/100?random=108', 
          countryCodes: ['sa'],
          description: 'أدوات منزلية ومستلزمات العائلة.',
          longDescription: '<p>كل ما يحتاجه منزلك من أدوات مطبخ وتنظيف.</p>',
          storeUrl: '#',
          shippingInfo: 'توصيل لجميع مناطق المملكة',
          returnPolicy: 'إرجاع سهل',
          isActive: true
        },
        { 
          name: 'أول بيردز', 
          slug: 'allbirds', 
          category: 'fashion', 
          logoUrl: 'https://picsum.photos/100/100?random=109', 
          countryCodes: ['ae', 'sa', 'kw'],
          description: 'أحذية مريحة ومستدامة.',
          longDescription: '<p>أحذية مصنوعة من الصوف ومواد طبيعية.</p>',
          storeUrl: 'https://www.allbirds.ae',
          shippingInfo: 'شحن مجاني',
          returnPolicy: 'تجربة 30 يوم',
          isActive: true
        },
        { 
          name: 'سبورتر', 
          slug: 'sporter', 
          category: 'beauty', 
          logoUrl: 'https://picsum.photos/100/100?random=110', 
          countryCodes: majorRegional,
          description: 'المتجر الأول للمكملات الرياضية في المنطقة.',
          longDescription: '<p>بروتين، فيتامينات، وسناكس صحية.</p>',
          storeUrl: 'https://www.sporter.com',
          shippingInfo: 'شحن سريع ومضمون',
          returnPolicy: 'إرجاع المنتجات غير المفتوحة',
          isActive: true
        },
        { 
          name: 'المطار', 
          slug: 'almatar', 
          category: 'travel', 
          logoUrl: 'https://picsum.photos/100/100?random=111', 
          countryCodes: ['sa', 'ae', 'kw', 'bh'],
          description: 'حجز طيران وفنادق بأفضل الأسعار.',
          longDescription: '<p>تطبيق المطار يوفر لك خصومات حصرية على السفر.</p>',
          storeUrl: 'https://almatar.com',
          shippingInfo: 'حجز فوري',
          returnPolicy: 'حسب شروط الحجز',
          isActive: true
        },
        { 
          name: 'ناو ناو', 
          slug: 'nownow', 
          category: 'grocery', 
          logoUrl: 'https://picsum.photos/100/100?random=112', 
          countryCodes: ['ae'],
          description: 'توصيل مقاضي وسوبرماركت في دقائق.',
          longDescription: '<p>تطبيق شامل لتوصيل الطلبات اليومية في الإمارات.</p>',
          storeUrl: 'https://www.nownow.ae',
          shippingInfo: 'توصيل خلال 60 دقيقة',
          returnPolicy: 'دعم فوري',
          isActive: true
        },
        { 
          name: 'وفرة', 
          slug: 'waffrah', 
          category: 'grocery', 
          logoUrl: 'https://picsum.photos/100/100?random=113', 
          countryCodes: ['sa'],
          description: 'مقاضي الجملة لباب بيتك.',
          longDescription: '<p>تطبيق وفرة يوفر لك منتجات البقالة بأسعار الجملة.</p>',
          storeUrl: 'https://www.waffrah.com',
          shippingInfo: 'توصيل مبرد',
          returnPolicy: 'إرجاع التالف',
          isActive: true
        },
        { 
          name: 'كيابي', 
          slug: 'kiabi', 
          category: 'fashion', 
          logoUrl: 'https://picsum.photos/100/100?random=114', 
          countryCodes: ['ae', 'sa'],
          description: 'أزياء فرنسية لكل العائلة بأسعار مميزة.',
          longDescription: '<p>ملابس عصرية ومريحة للأطفال والكبار.</p>',
          storeUrl: 'https://www.kiabi.ae',
          shippingInfo: 'شحن مجاني عند الطلب بـ 100+',
          returnPolicy: 'إرجاع سهل',
          isActive: true
        },
        { 
          name: 'سامسونج', 
          slug: 'samsung', 
          category: 'electronics', 
          logoUrl: 'https://picsum.photos/100/100?random=115', 
          countryCodes: majorRegional,
          description: 'المتجر الرسمي لأحدث هواتف وأجهزة سامسونج.',
          longDescription: '<p>جالكسي، تلفزيونات، وأجهزة منزلية ذكية.</p>',
          storeUrl: 'https://www.samsung.com',
          shippingInfo: 'شحن مجاني وتركيب',
          returnPolicy: 'إرجاع خلال 7 أيام',
          isActive: true
        },
        { 
          name: 'ممزورلد', 
          slug: 'mumzworld', 
          category: 'home', 
          logoUrl: 'https://picsum.photos/100/100?random=116', 
          countryCodes: majorRegional,
          description: 'الوجهة الأولى للأم والطفل في الشرق الأوسط.',
          longDescription: '<p>كل ما تحتاجه الأم وطفلها من ملابس، ألعاب، عربات أطفال، ومستلزمات مدرسية بأفضل الأسعار.</p>',
          storeUrl: 'https://www.mumzworld.com',
          shippingInfo: 'توصيل مجاني للطلبات فوق 200 ريال',
          returnPolicy: 'إرجاع سهل ومجاني',
          isActive: true
        }
    ];

    // Check availability and add missing stores
    for (const store of newStores) {
        if (!existingSlugs.has(store.slug)) {
            const docRef = doc(collection(this.db, 'stores'));
            const storeData = { 
                ...store, 
                seo: { 
                    metaTitle: `كود خصم ${store.name}`, 
                    metaDescription: store.description, 
                    slug: store.slug, 
                    ogTitle: store.name, 
                    ogDescription: store.description, 
                    ogImage: siteLogo // Use site logo instead of store logo
                } 
            };
            batch.set(docRef, storeData);
            addedCount++;
        }
    }

    if (addedCount > 0) {
       console.log(`Adding ${addedCount} new stores...`);
       await batch.commit();
       // Refresh local signal to reflect changes immediately
       const snapshot = await getDocs(collection(this.db, 'stores'));
       this.stores.set(snapshot.docs.map(d => ({ ...d.data(), id: d.id } as Store)));
    }
  }

  private _seedStores = async () => {};
  private _seedCoupons = async () => {};
  private _seedSlides = async () => {};
  private _seedAdBanners = async () => {};
  
  private _seedBlogPosts = async () => {
     // Seed specific SEO articles matching the new structure
     await addDoc(collection(this.db, 'blogPosts'), {
        title: 'أفضل مواقع التسوق أونلاين في الإمارات 2026 - دليل شامل',
        slug: 'best-online-shopping-sites-uae-2026',
        image: 'https://picsum.photos/800/400',
        excerpt: 'تعرف على قائمة أفضل 10 مواقع للتسوق في دبي وأبوظبي مع كوبونات خصم حصرية.',
        content: '<p>التسوق في الإمارات متعة لا تنتهي...</p>',
        date: new Date().toISOString().split('T')[0],
        status: 'published',
        author: 'Sarah Ali',
        category: 'uae-shopping-guide', // Matches new slug
        countryCodes: ['ae'],
        seo: { metaTitle: 'أفضل مواقع التسوق في الإمارات', metaDescription: 'دليل التسوق...', ogImage: '', ogTitle: '', ogDescription: '' }
     });

     await addDoc(collection(this.db, 'blogPosts'), {
        title: 'أقوى كود خصم نون السعودية للملابس والموضة',
        slug: 'noon-saudi-fashion-coupon',
        image: 'https://picsum.photos/800/401',
        excerpt: 'وفر 50 ريال على مشترياتك من نون السعودية في قسم الأزياء.',
        content: '<p>استخدم كود الخصم عند الدفع...</p>',
        date: new Date().toISOString().split('T')[0],
        status: 'published',
        author: 'Ahmed Mohsen',
        category: 'ksa-fashion-deals', // Matches new slug
        countryCodes: ['sa'],
        seo: { metaTitle: 'كود خصم نون أزياء', metaDescription: 'خصم نون...', ogImage: '', ogTitle: '', ogDescription: '' }
     });
  };

  private _seedAdmins = async () => {
     await addDoc(collection(this.db, 'admins'), { username: 'admin', password: 'password123' });
  };
}