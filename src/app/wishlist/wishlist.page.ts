import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  heartOutline,
  airplaneOutline,
  locationOutline,
  addOutline,
  checkmarkCircle,
  ellipseOutline,
  trashOutline,
  closeOutline,
  flagOutline
} from 'ionicons/icons';

import { WishlistItem } from '../models/trip.model';
import { TripStorageService } from '../services/trip-storage.service';

@Component({
  selector: 'app-wishlist',
  templateUrl: './wishlist.page.html',
  styleUrls: ['./wishlist.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonContent, IonIcon]
})
export class WishlistPage {

  items: WishlistItem[] = [];
  destination = '';
  country = '';
  notes = '';

  showForm = false;
  loading = true;
  saving = false;
  errorMessage = '';
  successMessage = '';

  filter: 'all' | 'dreaming' | 'visited' = 'all';

  constructor(
    private storage: TripStorageService,
    private cdr: ChangeDetectorRef
  ) {
    addIcons({
      heartOutline,
      airplaneOutline,
      locationOutline,
      addOutline,
      checkmarkCircle,
      ellipseOutline,
      trashOutline,
      closeOutline,
      flagOutline
    });
  }

  async ionViewWillEnter() {
    await this.loadItems();
  }

  async loadItems() {
    this.loading = true;
    this.errorMessage = '';

    try {
      this.items = await this.storage.getWishlist();

      this.items.sort((a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
      );
    } catch (error) {
      this.errorMessage = 'Unable to load your wishlist.';
    } finally {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  get visitedCount(): number {
    return this.items.filter(item => item.visited).length;
  }

  get dreamingCount(): number {
    return this.items.length - this.visitedCount;
  }

  get progress(): number {
    return this.items.length
      ? Math.round(this.visitedCount / this.items.length * 100)
      : 0;
  }

  get filteredItems(): WishlistItem[] {
    if (this.filter === 'visited') {
      return this.items.filter(item => item.visited);
    }

    if (this.filter === 'dreaming') {
      return this.items.filter(item => !item.visited);
    }

    return this.items;
  }

  setFilter(value: 'all' | 'dreaming' | 'visited') {
    this.filter = value;
  }

  cancelForm() {
    this.showForm = false;
    this.destination = '';
    this.country = '';
    this.notes = '';
    this.errorMessage = '';
  }

  async addItem() {
    if (this.saving) return;

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.destination.trim() || !this.country.trim()) {
      this.errorMessage = 'Please enter a destination and country.';
      return;
    }

    const duplicate = this.items.some(item =>
      item.destination.toLowerCase() ===
        this.destination.trim().toLowerCase() &&
      item.country.toLowerCase() ===
        this.country.trim().toLowerCase()
    );

    if (duplicate) {
      this.errorMessage = 'This destination is already on your wishlist.';
      return;
    }

    const item: WishlistItem = {
      id: crypto.randomUUID(),
      destination: this.destination.trim(),
      country: this.country.trim(),
      notes: this.notes.trim(),
      visited: false,
      createdAt: new Date().toISOString()
    };

    this.saving = true;

    try {
      await this.storage.addWishlistItem(item);
      this.cancelForm();
      this.filter = 'all';
      await this.loadItems();
      if (!this.errorMessage) {
        this.successMessage = 'A new dream has been added!';
      }
    } catch (error) {
      this.errorMessage = 'Unable to save your destination.';
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  async toggleVisited(item: WishlistItem) {
    if (this.saving) return;

    this.saving = true;
    this.successMessage = '';
    this.errorMessage = '';

    try {
      await this.storage.updateWishlistItem({
        ...item,
        visited: !item.visited
      });

      await this.loadItems();

      if (!this.errorMessage) {
        this.successMessage = !item.visited
          ? 'Another dream came true!'
          : 'Moved back to your travel dreams.';
      }
    } catch (error) {
      this.errorMessage = 'Unable to update this destination.';
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }

  async deleteItem(item: WishlistItem) {
    if (this.saving) return;

    if (!window.confirm(
      'Remove ' + item.destination + ' from your wishlist?'
    )) return;

    this.saving = true;
    this.successMessage = '';

    try {
      await this.storage.deleteWishlistItem(item.id);
      await this.loadItems();
    } catch (error) {
      this.errorMessage = 'Unable to remove this destination.';
    } finally {
      this.saving = false;
      this.cdr.detectChanges();
    }
  }
}
