import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  heart,
  heartOutline,
  locationOutline,
  imageOutline,
  star
} from 'ionicons/icons';

import { Trip } from '../../models/trip.model';

@Component({
  selector: 'app-trip-card',
  templateUrl: './trip-card.component.html',
  styleUrls: ['./trip-card.component.scss'],
  standalone: true,
  imports: [CommonModule, RouterLink, IonIcon]
})
export class TripCardComponent {

  @Input({ required: true }) trip!: Trip;

  constructor() {
    addIcons({
      heart,
      heartOutline,
      locationOutline,
      imageOutline,
      star
    });
  }
}
