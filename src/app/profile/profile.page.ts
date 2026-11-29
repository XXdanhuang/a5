import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  personOutline,
  airplaneOutline,
  globeOutline,
  mapOutline,
  heartOutline,
  starOutline,
  cameraOutline,
  createOutline,
  checkmarkOutline,
  bookOutline,
  arrowForwardOutline,
  closeOutline
} from 'ionicons/icons';

import { Trip, WishlistItem } from '../models/trip.model';
import { TripStorageService } from '../services/trip-storage.service';
import { TripCardComponent } from '../components/trip-card/trip-card.component';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    IonIcon,
    TripCardComponent
  ]
})
export class ProfilePage {

  trips: Trip[] = [];
  wishlist: WishlistItem[] = [];

  travelerName = 'Little Explorer';
  draftName = '';
  editingName = false;
  loading = true;
  errorMessage = '';
  nameError = '';

  constructor(
    private storage: TripStorageService,
    private cdr: ChangeDetectorRef
  ) {
    addIcons({
      personOutline,
      airplaneOutline,
      globeOutline,
      mapOutline,
      heartOutline,
      starOutline,
      cameraOutline,
      createOutline,
      checkmarkOutline,
      bookOutline,
      arrowForwardOutline,
      closeOutline
    });
  }

  async ionViewWillEnter() {
    try {
      this.travelerName =
        localStorage.getItem('wandernote-traveler-name')
        || 'Little Explorer';
    } catch {
      this.travelerName = 'Little Explorer';
    }

    await this.loadProfile();
  }

  async loadProfile() {
    this.loading = true;
    this.errorMessage = '';

    try {
      const [trips, wishlist] = await Promise.all([
        this.storage.getTrips(),
        this.storage.getWishlist()
      ]);

      this.trips = trips;
      this.wishlist = wishlist;
    } catch (error) {
      this.errorMessage = 'Unable to load your travel passport.';
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  get initials(): string {
    return this.travelerName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(word => word.charAt(0).toUpperCase())
      .join('');
  }

  get countries(): { name: string; count: number }[] {
    const result = new Map<string, { name: string; count: number }>();

    for (const trip of this.trips) {
      const name = trip.country.trim();
      if (!name) continue;

      const key = name.toLowerCase();
      const existing = result.get(key);

      if (existing) {
        existing.count++;
      } else {
        result.set(key, { name, count: 1 });
      }
    }

    return Array.from(result.values())
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  get favoriteTrips(): Trip[] {
    return this.trips.filter(trip => trip.favorite);
  }

  get photoCount(): number {
    return this.trips.reduce(
      (total, trip) => total + trip.photos.length, 0
    );
  }

  get averageRating(): string {
    const rated = this.trips.filter(trip => trip.rating > 0);

    if (!rated.length) return '-';

    const total = rated.reduce(
      (sum, trip) => sum + trip.rating, 0
    );

    return (total / rated.length).toFixed(1);
  }

  get visitedCount(): number {
    return this.wishlist.filter(item => item.visited).length;
  }

  get firstJourney(): string | undefined {
    if (!this.trips.length) return undefined;

    return this.trips
      .map(trip => trip.startDate)
      .filter(Boolean)
      .sort()[0];
  }

  startEditingName() {
    this.draftName = this.travelerName;
    this.nameError = '';
    this.editingName = true;
  }

  cancelEditingName() {
    this.editingName = false;
    this.nameError = '';
  }

  saveName() {
    const name = this.draftName.trim();

    if (!name) {
      this.nameError = 'Please enter a traveler name.';
      return;
    }

    try {
      localStorage.setItem('wandernote-traveler-name', name);
      this.travelerName = name;
      this.editingName = false;
      this.nameError = '';
    } catch {
      this.nameError = 'Unable to save your name.';
    }
  }
}
