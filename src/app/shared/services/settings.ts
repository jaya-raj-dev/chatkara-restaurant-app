
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface RestaurantSettings {
  restaurantName: string;
  restaurantAddress: string;
  restaurantPhone: string;
  restaurantGSTIN: string;
  gstRate: number;
  packagingCharge: number;
}

@Injectable({
  providedIn: 'root'
})
export class SettingsService {

  private defaultSettings: RestaurantSettings = {
    restaurantName: 'Chatkara',
    restaurantAddress: 'Subhas Nagar, Begur, Bengaluru',
    restaurantPhone: '9876549521',
    restaurantGSTIN: '',
    gstRate: 5,
    packagingCharge: 20
  };

  private settingsSubject = new BehaviorSubject<RestaurantSettings>(
    this.defaultSettings
  );

  settings$ = this.settingsSubject.asObservable();

  get currentSettings(): RestaurantSettings {
    return this.settingsSubject.value;
  }

  updateSettings(settings: RestaurantSettings): void {
    this.settingsSubject.next({ ...settings });
  }
}
