import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  homeOutline,
  bookOutline,
  addOutline,
  heartOutline,
  personOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-bottom-nav',
  templateUrl: './bottom-nav.component.html',
  styleUrls: ['./bottom-nav.component.scss'],
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IonIcon]
})
export class BottomNavComponent {
  constructor() {
    addIcons({
      homeOutline,
      bookOutline,
      addOutline,
      heartOutline,
      personOutline
    });
  }
}
