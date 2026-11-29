import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  heart,
  heartOutline,
  locationOutline,
  calendarOutline,
  star,
  starOutline,
  createOutline,
  trashOutline,
  bookOutline,
  checkmarkOutline,
  closeOutline,
  airplaneOutline
} from 'ionicons/icons';

import { Trip } from '../models/trip.model';
import { TripStorageService } from '../services/trip-storage.service';

@Component({
  selector: 'app-trip-details',
  templateUrl: './trip-details.page.html',
  styleUrls: ['./trip-details.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    IonIcon
  ]
})
export class TripDetailsPage {

  trip: Trip | undefined;
  draft: Trip | undefined;
  loading = true;
  editing = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
  stars = [1, 2, 3, 4, 5];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private storage: TripStorageService,
    private cdr: ChangeDetectorRef
  ) {
    addIcons({
      arrowBackOutline,
      heart,
      heartOutline,
      locationOutline,
      calendarOutline,
      star,
      starOutline,
      createOutline,
      trashOutline,
      bookOutline,
      checkmarkOutline,
      closeOutline,
      airplaneOutline
    });
  }

  async ionViewWillEnter() {
    this.editing = false;
    this.draft = undefined;
    this.successMessage = '';
    await this.loadTrip();
  }

  async loadTrip() {
    this.loading = true;
    this.errorMessage = '';

    try {
      const id = this.route.snapshot.paramMap.get('id');

      this.trip = id
        ? await this.storage.getTrip(id)
        : undefined;

      if (!this.trip) {
        this.errorMessage = 'This memory could not be found.';
      }
    } catch (error) {
      console.error(error);
      this.errorMessage = 'Unable to open this memory.';
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  async toggleFavorite() {
    if (!this.trip || this.saving || this.editing) return;

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      await this.storage.toggleFavorite(this.trip.id);
      this.trip = await this.storage.getTrip(this.trip.id);

      this.successMessage = this.trip?.favorite
        ? 'Added to your favorites.'
        : 'Removed from your favorites.';
    } catch (error) {
      this.errorMessage = 'Unable to update your favorite.';
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  startEditing() {
    if (!this.trip) return;

    this.draft = {
      ...this.trip,
      photos: [...this.trip.photos]
    };

    this.editing = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelEditing() {
    this.editing = false;
    this.draft = undefined;
    this.errorMessage = '';
  }

  async saveChanges() {
    if (!this.draft || this.saving) return;

    const updated = {
      ...this.draft,
      title: this.draft.title.trim(),
      destination: this.draft.destination.trim(),
      country: this.draft.country.trim()
    };

    if (
      !updated.title ||
      !updated.destination ||
      !updated.country ||
      !updated.startDate ||
      !updated.endDate
    ) {
      this.errorMessage = 'Please complete all required fields.';
      return;
    }

    if (updated.endDate < updated.startDate) {
      this.errorMessage = 'End date cannot be before start date.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';

    try {
      await this.storage.updateTrip(updated);
      this.trip = updated;
      this.editing = false;
      this.draft = undefined;
      this.successMessage = 'Your memory has been updated.';
    } catch (error) {
      this.errorMessage = 'Unable to save your changes.';
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  async deleteTrip() {
    if (!this.trip || this.saving) return;

    const confirmed = window.confirm(
      'Delete this memory? This action cannot be undone.'
    );

    if (!confirmed) return;

    this.saving = true;

    try {
      await this.storage.deleteTrip(this.trip.id);
      await this.router.navigate(['/journal']);
    } catch (error) {
      this.errorMessage = 'Unable to delete this memory.';
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }
}
