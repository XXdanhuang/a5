import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent, IonIcon, ToastController } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  airplaneOutline,
  cameraOutline,
  star,
  starOutline,
  heartOutline,
  closeOutline,
  checkmarkOutline,
  imageOutline
} from 'ionicons/icons';

import { Trip } from '../models/trip.model';
import { TripStorageService } from '../services/trip-storage.service';

@Component({
  selector: 'app-add-trip',
  templateUrl: './add-trip.page.html',
  styleUrls: ['./add-trip.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonContent, IonIcon]
})
export class AddTripPage {

  title = '';
  destination = '';
  country = '';
  startDate = '';
  endDate = '';
  notes = '';
  photos: string[] = [];
  rating = 0;
  favorite = false;

  stars = [1, 2, 3, 4, 5];
  saving = false;
  readingPhotos = false;
  errorMessage = '';

  constructor(
    private storage: TripStorageService,
    private router: Router,
    private toastController: ToastController,
    private cdr: ChangeDetectorRef
  ) {
    addIcons({
      airplaneOutline,
      cameraOutline,
      star,
      starOutline,
      heartOutline,
      closeOutline,
      checkmarkOutline,
      imageOutline
    });
  }

  setRating(value: number) {
    this.rating = value;
  }

  async onPhotosSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);

    this.errorMessage = '';
    this.readingPhotos = true;

    try {
      for (const file of files) {

        if (this.photos.length >= 6) {
          this.errorMessage = 'You can add up to 6 photos per trip.';
          break;
        }

        if (!file.type.startsWith('image/')) {
          this.errorMessage = 'Please select image files only.';
          continue;
        }

        if (file.size > 5 * 1024 * 1024) {
          this.errorMessage = 'Each photo must be smaller than 5 MB.';
          continue;
        }

        const photo = await this.readPhoto(file);
        this.photos.push(photo);
      }
    } catch (error) {
      console.error(error);
      this.errorMessage = 'Unable to read this photo. Please try again.';
    } finally {
      input.value = '';
      this.readingPhotos = false;
      this.cdr.detectChanges();
    }
  }

  private readPhoto(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);

      reader.readAsDataURL(file);
    });
  }

  removePhoto(index: number) {
    this.photos.splice(index, 1);
  }

  async saveTrip() {

    if (this.saving || this.readingPhotos) return;

    this.errorMessage = '';

    if (!this.title.trim() ||
        !this.destination.trim() ||
        !this.country.trim()) {
      this.errorMessage = 'Please enter a title, destination and country.';
      return;
    }

    if (!this.startDate || !this.endDate) {
      this.errorMessage = 'Please select your travel dates.';
      return;
    }

    if (this.endDate < this.startDate) {
      this.errorMessage = 'End date cannot be earlier than start date.';
      return;
    }

    this.saving = true;

    const trip: Trip = {
      id: crypto.randomUUID(),
      title: this.title.trim(),
      destination: this.destination.trim(),
      country: this.country.trim(),
      startDate: this.startDate,
      endDate: this.endDate,
      notes: this.notes.trim(),
      photos: [...this.photos],
      rating: this.rating,
      favorite: this.favorite,
      createdAt: new Date().toISOString()
    };

    try {
      await this.storage.addTrip(trip);
    } catch (error) {
      console.error('Failed to save trip:', error);
      this.errorMessage = 'Unable to save your memory. Please try again.';
      this.saving = false;
      this.cdr.detectChanges();
      return;
    }

    this.resetForm();
    this.saving = false;
    this.cdr.detectChanges();

    const toast = await this.toastController.create({
      message: 'Your memory has been saved!',
      duration: 2500,
      color: 'success',
      position: 'top'
    });

    await toast.present();
    await this.router.navigateByUrl('/home');
  }

  resetForm() {
    this.title = '';
    this.destination = '';
    this.country = '';
    this.startDate = '';
    this.endDate = '';
    this.notes = '';
    this.photos = [];
    this.rating = 0;
    this.favorite = false;
    this.errorMessage = '';
  }
}
