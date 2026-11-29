import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  searchOutline,
  bookOutline,
  airplaneOutline,
  heartOutline,
  addOutline,
  closeOutline,
  compassOutline
} from 'ionicons/icons';

import { Trip } from '../models/trip.model';
import { TripStorageService } from '../services/trip-storage.service';
import { TripCardComponent } from '../components/trip-card/trip-card.component';

@Component({
  selector: 'app-journal',
  templateUrl: './journal.page.html',
  styleUrls: ['./journal.page.scss'],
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
export class JournalPage {

  trips: Trip[] = [];
  searchQuery = '';
  filter: 'all' | 'favorites' = 'all';
  sortOrder = 'newest';
  loading = true;
  errorMessage = '';

  constructor(
    private storage: TripStorageService,
    private cdr: ChangeDetectorRef
  ) {
    addIcons({
      searchOutline,
      bookOutline,
      airplaneOutline,
      heartOutline,
      addOutline,
      closeOutline,
      compassOutline
    });
  }

  async ionViewWillEnter() {
    await this.loadTrips();
  }

  async loadTrips() {
    this.loading = true;
    this.errorMessage = '';

    try {
      this.trips = await this.storage.getTrips();
    } catch (error) {
      console.error('Failed to load journal:', error);
      this.errorMessage = 'Unable to open your journal. Please try again.';
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  setFilter(value: 'all' | 'favorites') {
    this.filter = value;
  }

  clearSearch() {
    this.searchQuery = '';
  }

  get favoriteCount(): number {
    return this.trips.filter(trip => trip.favorite).length;
  }

  get filteredTrips(): Trip[] {
    const query = this.searchQuery.trim().toLowerCase();

    let result = this.trips.filter(trip => {
      const matchesSearch = [
        trip.title,
        trip.destination,
        trip.country,
        trip.notes
      ].some(value => value.toLowerCase().includes(query));

      const matchesFilter =
        this.filter === 'all' || trip.favorite;

      return matchesSearch && matchesFilter;
    });

    return result.sort((a, b) => {
      const difference =
        new Date(b.startDate).getTime() -
        new Date(a.startDate).getTime();

      return this.sortOrder === 'newest'
        ? difference
        : -difference;
    });
  }

  trackByTrip(index: number, trip: Trip): string {
    return trip.id;
  }
}
