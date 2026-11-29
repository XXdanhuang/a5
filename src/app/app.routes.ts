import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./home/home.page').then(m => m.HomePage),
  },
  {
    path: 'journal',
    loadComponent: () =>
      import('./journal/journal.page').then(m => m.JournalPage),
  },
  {
    path: 'add-trip',
    loadComponent: () =>
      import('./add-trip/add-trip.page').then(m => m.AddTripPage),
  },
  {
    path: 'trip-details/:id',
    loadComponent: () =>
      import('./trip-details/trip-details.page').then(m => m.TripDetailsPage),
  },
  {
    path: 'wishlist',
    loadComponent: () =>
      import('./wishlist/wishlist.page').then(m => m.WishlistPage),
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./profile/profile.page').then(m => m.ProfilePage),
  },
  {
    path: '**',
    redirectTo: 'home',
  },
];
