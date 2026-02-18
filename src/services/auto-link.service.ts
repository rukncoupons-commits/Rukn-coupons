import { Injectable, inject } from '@angular/core';
import { DataService, Store, BlogPost, Coupon } from './data.service';

interface LinkResult {
  processedHtml: string;
  detectedStoreIds: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AutoLinkService {
  dataService = inject(DataService);

  /**
   * Main function to process article content.
   * Scans for store names and replaces the FIRST occurrence with a link.
   * Respects "autoLink" toggle.
   */
  processContent(html: string, post: BlogPost, countryCode: string): LinkResult {
    const availableStores = this.dataService.currentCountryStores();
    const detectedStoreIds = new Set<string>();
    
    // If auto-linking is disabled, return original HTML but still scan for related items if needed
    // However, usually we want related items even if linking is off, so we might scan anyway 
    // but not replace. For efficiency, if off, we skip replacement.
    
    if (!html || !post.autoLink) {
       return { processedHtml: html, detectedStoreIds: [] };
    }

    // Safe DOM Parsing
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const walk = document.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, null);

    let node: Node | null;
    const storesToLink = availableStores.filter(s => s.isActive !== false); // Only active stores
    
    // Track which stores have been linked already (First Mention Rule)
    const linkedStoreIds = new Set<string>();

    while ((node = walk.nextNode())) {
      // Skip if parent is already an anchor tag or a heading
      const parentName = node.parentElement?.tagName.toLowerCase();
      if (parentName === 'a' || parentName?.match(/^h[1-6]$/)) {
        continue;
      }

      let text = node.nodeValue;
      if (!text) continue;

      let replacementMade = false;
      const fragments: (string | Node)[] = [];
      let lastIndex = 0;

      // Find all matches in this text node
      // We need a sophisticated way to match multiple stores in one text node without overlap
      // Simplification: We iterate stores and replace. To avoid messing up offsets, 
      // we can do a single pass matching all store names.
      
      // Construct a big Regex for all unlinked stores
      // Sort by length desc to match "Noon Daily" before "Noon"
      const candidates = storesToLink
         .filter(s => !linkedStoreIds.has(s.id))
         .sort((a, b) => b.name.length - a.name.length);

      if (candidates.length === 0) continue;

      // Build regex: boundaries \b to avoid partial matches
      // Escape special regex chars in store names
      const escapeRegExp = (string: string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = new RegExp(`\\b(${candidates.map(c => escapeRegExp(c.name)).join('|')})\\b`, 'i');

      const match = pattern.exec(text);

      if (match) {
         const matchedName = match[0]; // Case insensitive match from text
         const store = candidates.find(s => s.name.toLowerCase() === matchedName.toLowerCase());

         if (store) {
            // Split text node
            const splitIndex = match.index;
            const beforeText = text.substring(0, splitIndex);
            const afterText = text.substring(splitIndex + matchedName.length);

            // Create Link Node
            const a = document.createElement('a');
            a.href = `/${countryCode}/${store.slug}`; // Internal routing path
            a.textContent = matchedName;
            a.className = 'text-blue-600 font-bold hover:underline'; // Styling
            // a.target = '_blank'; // Optional, but usually internal links stay in tab or open new if explicitly desired

            // Replace original node
            const parent = node.parentNode;
            if (parent) {
               if (beforeText) parent.insertBefore(document.createTextNode(beforeText), node);
               parent.insertBefore(a, node);
               if (afterText) {
                  // The rest of the text needs to be processed in next iteration or recursed?
                  // For simplicity in this TreeWalker, we insert the rest as a text node 
                  // BUT the TreeWalker might not visit the newly inserted matching node. 
                  // To be safe, we just process one match per text node to avoid infinite loops or complexity.
                  // It's acceptable for an MVP to link one store per paragraph text node.
                  const afterNode = document.createTextNode(afterText);
                  parent.insertBefore(afterNode, node);
               }
               parent.removeChild(node);
               
               // Mark as linked
               linkedStoreIds.add(store.id);
               detectedStoreIds.add(store.id);
               
               // Reset walker to current position is tricky, but since we replaced 'node', 
               // the walker continues.
            }
         }
      }
    }

    return {
      processedHtml: doc.body.innerHTML,
      detectedStoreIds: Array.from(detectedStoreIds)
    };
  }

  /**
   * Resolves related coupons based on:
   * 1. Manual Pinned Coupons (High Priority)
   * 2. Manual Linked Stores
   * 3. Auto-detected Stores from text
   */
  getRelatedCoupons(post: BlogPost): Coupon[] {
    const allCoupons = this.dataService.currentCountryCoupons(); // Already filtered by Country & Rules
    const results: Coupon[] = [];
    const seenCouponIds = new Set<string>();

    // 1. Manual Pinned Coupons (Highest Priority)
    if (post.manualCouponIds && post.manualCouponIds.length > 0) {
       const pinned = allCoupons.filter(c => post.manualCouponIds?.includes(c.id));
       pinned.forEach(c => {
          results.push(c);
          seenCouponIds.add(c.id);
       });
    }

    // 2. Resolve Stores (Manual + Legacy + Auto - strictly in this order if we tracked auto)
    // Note: Auto-detected IDs are not stored in DB, they are runtime. 
    // To show auto-detected coupons, we would need the output of processContent.
    // However, for the "Best Coupons" section, we usually rely on explicit relationships 
    // OR we can perform a quick scan here if needed. 
    
    // Better approach: The Component calls processContent -> gets IDs -> calls this method with extra IDs.
    // Let's adjust signature.
    return results;
  }

  /**
   * Advanced Merger to be called by Component
   */
  mergeRelatedCoupons(
     post: BlogPost, 
     autoDetectedStoreIds: string[] = []
  ): Coupon[] {
     const allCoupons = this.dataService.currentCountryCoupons();
     const results: Coupon[] = [];
     const seen = new Set<string>();

     // Helper to add
     const add = (coupons: Coupon[]) => {
        coupons.forEach(c => {
           if (!seen.has(c.id)) {
              results.push(c);
              seen.add(c.id);
           }
        });
     };

     // 1. Pinned Coupons
     if (post.manualCouponIds?.length) {
        add(allCoupons.filter(c => post.manualCouponIds!.includes(c.id)));
     }

     // 2. Stores (Manual)
     // Support both new manualStoreIds and deprecated relatedStoreIds for backward comp
     const manualStores = [...(post.manualStoreIds || []), ...(post.relatedStoreIds || [])];
     if (manualStores.length) {
        const storeCoupons = allCoupons.filter(c => manualStores.includes(c.storeId));
        // Sort store coupons by exclusivity/discount
        storeCoupons.sort((a,b) => (Number(b.isExclusive) - Number(a.isExclusive))); 
        add(storeCoupons);
     }

     // 3. Stores (Auto-Detected)
     if (autoDetectedStoreIds.length) {
        // Filter out stores already covered manually to avoid dupe logic
        const autoIds = autoDetectedStoreIds.filter(id => !manualStores.includes(id));
        const autoCoupons = allCoupons.filter(c => autoIds.includes(c.storeId));
        add(autoCoupons);
     }

     // Limit total results (e.g. 6 cards)
     return results.slice(0, 6);
  }
}
