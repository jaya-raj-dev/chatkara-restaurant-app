import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  SettingsService,
  RestaurantSettings
} from '../../shared/services/settings';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css'
})
export class Settings {

  settings: RestaurantSettings;

  savedMessage = '';

  constructor(private settingsService: SettingsService) {
    this.settings = { ...this.settingsService.currentSettings };
  }

  saveSettings(): void {
    if (!this.settings.restaurantName.trim()) {
      alert('Please enter restaurant name.');
      return;
    }

    if (!this.settings.restaurantAddress.trim()) {
      alert('Please enter restaurant address.');
      return;
    }

    if (!this.settings.restaurantPhone.trim()) {
      alert('Please enter restaurant phone number.');
      return;
    }

    if (
      !Number.isFinite(Number(this.settings.gstRate)) ||
      this.settings.gstRate < 0 ||
      this.settings.gstRate > 100
    ) {
      alert('Please enter a valid GST percentage between 0 and 100.');
      return;
    }

    if (
      !Number.isFinite(Number(this.settings.packagingCharge)) ||
      this.settings.packagingCharge < 0
    ) {
      alert('Please enter a valid packaging charge.');
      return;
    }

    this.settingsService.updateSettings(this.settings);
    this.savedMessage = 'Settings saved successfully!';
  }
}

