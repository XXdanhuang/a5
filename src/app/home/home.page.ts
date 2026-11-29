import { TripCardComponent } from '../components/trip-card/trip-card.component';
import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  airplaneOutline,
  mapOutline,
  globeOutline,
  heartOutline,
  bookOutline,
  arrowForwardOutline,
  addOutline,
  locationOutline,
  imageOutline
} from 'ionicons/icons';

import { Trip } from '../models/trip.model';
import { TripStorageService } from '../services/trip-storage.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [TripCardComponent, CommonModule, RouterLink, IonContent, IonIcon]
})
export class HomePage {

  trips: Trip[] = [];
  tripCount = 0;
  countryCount = 0;
  favoriteCount = 0;
  recentTrips: Trip[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    private storage: TripStorageService,
    private cdr: ChangeDetectorRef
  ) {
    addIcons({
      airplaneOutline,
      mapOutline,
      globeOutline,
      heartOutline,
      bookOutline,
      arrowForwardOutline,
      addOutline,
      locationOutline,
      imageOutline
    });
  }

  async ngOnInit() {
    await this.loadTrips();
  }

  async ionViewWillEnter() {
    await this.loadTrips();
  }

  async loadTrips() {
    this.loading = true;
    this.errorMessage = '';

    try {
      console.log('WanderNote: Loading trips...');
      this.trips = await this.storage.getTrips();
      console.log('WanderNote: Trips loaded', this.trips);

      this.tripCount = this.trips.length;

      this.countryCount = new Set(
        this.trips
          .map(trip => trip.country.trim().toLowerCase())
          .filter(country => country !== '')
      ).size;

      this.favoriteCount = this.trips.filter(
        trip => trip.favorite
      ).length;

      this.recentTrips = this.trips.slice(0, 3);

    } catch (error) {
      console.error('Failed to load trips:', error);
      this.errorMessage = 'Unable to load your memories. Please try again.';
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
      console.log('WanderNote: Loading finished');
    }
  }
}




