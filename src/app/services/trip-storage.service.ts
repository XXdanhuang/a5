import { Injectable } from '@angular/core';
import { openDB, DBSchema } from 'idb';
import { Trip, WishlistItem } from '../models/trip.model';

interface WanderNoteDB extends DBSchema {
  trips: {
    key: string;
    value: Trip;
  };
  wishlist: {
    key: string;
    value: WishlistItem;
  };
}

@Injectable({
  providedIn: 'root'
})
export class TripStorageService {

  private dbPromise = openDB<WanderNoteDB>('wandernote-db', 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('trips')) {
        db.createObjectStore('trips', { keyPath: 'id' });
      }

      if (!db.objectStoreNames.contains('wishlist')) {
        db.createObjectStore('wishlist', { keyPath: 'id' });
      }
    }
  });

  // Add a new trip
  async addTrip(trip: Trip): Promise<void> {
    const db = await this.dbPromise;
    await db.add('trips', trip);
  }

  // Get all trips, newest first
  async getTrips(): Promise<Trip[]> {
    const db = await this.dbPromise;
    const trips = await db.getAll('trips');

    return trips.sort((a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
    );
  }

  // Get a single trip
  async getTrip(id: string): Promise<Trip | undefined> {
    const db = await this.dbPromise;
    return db.get('trips', id);
  }

  // Update an existing trip
  async updateTrip(trip: Trip): Promise<void> {
    const db = await this.dbPromise;
    await db.put('trips', trip);
  }

  // Delete a trip
  async deleteTrip(id: string): Promise<void> {
    const db = await this.dbPromise;
    await db.delete('trips', id);
  }

  // Toggle favorite status
  async toggleFavorite(id: string): Promise<void> {
    const db = await this.dbPromise;
    const tx = db.transaction('trips', 'readwrite');
    const trip = await tx.store.get(id);

    if (trip) {
      trip.favorite = !trip.favorite;
      await tx.store.put(trip);
    }

    await tx.done;
  }

  // Get favorite trips
  async getFavorites(): Promise<Trip[]> {
    const trips = await this.getTrips();
    return trips.filter(trip => trip.favorite);
  }

  // Add a wishlist item
  async addWishlistItem(item: WishlistItem): Promise<void> {
    const db = await this.dbPromise;
    await db.add('wishlist', item);
  }

  // Get all wishlist items
  async getWishlist(): Promise<WishlistItem[]> {
    const db = await this.dbPromise;
    return db.getAll('wishlist');
  }

  // Update a wishlist item
  async updateWishlistItem(item: WishlistItem): Promise<void> {
    const db = await this.dbPromise;
    await db.put('wishlist', item);
  }

  // Delete a wishlist item
  async deleteWishlistItem(id: string): Promise<void> {
    const db = await this.dbPromise;
    await db.delete('wishlist', id);
  }
}
