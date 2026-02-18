import '@angular/compiler';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './src/app.component';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withHashLocation, Routes } from '@angular/router';
import { LandingComponent } from './src/pages/landing/landing.component';
import { HomeComponent } from './src/pages/home/home.component';
import { StoreComponent } from './src/pages/store/store.component';
import { AdminComponent } from './src/pages/admin/admin.component';
import { CouponsComponent } from './src/pages/coupons/coupons.component';
import { BlogListComponent } from './src/pages/blog/blog-list.component';
import { BlogPostComponent } from './src/pages/blog/blog-post.component';
import { StoresComponent } from './src/pages/stores/stores.component';
import { AboutComponent } from './src/pages/static/about.component';
import { ContactComponent } from './src/pages/static/contact.component';
import { PrivacyComponent } from './src/pages/static/privacy.component';
import { LoginComponent } from './src/pages/login/login.component';
import { TemuLandingComponent } from './src/pages/temu-landing/temu-landing.component'; // Import Temu Landing
import { authGuard } from './src/guards/auth.guard';

const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'login', component: LoginComponent },
  { path: 'admin', component: AdminComponent, canActivate: [authGuard] },
  { path: 'temu', component: TemuLandingComponent }, // New Temu Route
  { path: ':country', component: HomeComponent },
  { path: ':country/coupons', component: CouponsComponent },
  { path: ':country/stores', component: StoresComponent },
  { path: ':country/blog', component: BlogListComponent },
  { path: ':country/blog/:slug', component: BlogPostComponent },
  { path: ':country/about', component: AboutComponent },
  { path: ':country/contact', component: ContactComponent },
  { path: ':country/privacy', component: PrivacyComponent },
  { path: ':country/:storeSlug', component: StoreComponent },
  { path: '**', redirectTo: '' }
];

bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes, withHashLocation())
  ]
}).catch((err) => console.error(err));

// AI Studio always uses an `index.tsx` file for all project types.
