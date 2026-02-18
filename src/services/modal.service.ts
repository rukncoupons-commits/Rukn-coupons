import { Injectable, signal } from '@angular/core';
import { Coupon } from './data.service';

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  readonly isModalOpen = signal(false);
  readonly currentCoupon = signal<Coupon | null>(null);

  open(coupon: Coupon) {
    this.currentCoupon.set(coupon);
    this.isModalOpen.set(true);
  }

  close() {
    this.isModalOpen.set(false);
    this.currentCoupon.set(null);
  }
}
