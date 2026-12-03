import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Asset } from '../../models/assets.model';
import { AssetsService } from '../../services/assets';

@Component({
  selector: 'app-assets',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assets.html',
  styleUrl: './assets.css',
})
export class Assets {
  private readonly assetsService = inject(AssetsService);

  readonly assets = signal<Asset[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  readonly totalAssets = computed(() => this.assets().length);
  readonly assignedAssets = computed(
    () => this.assets().filter((asset) => asset.status === 'Assigned').length
  );
  readonly availableAssets = computed(
    () => this.assets().filter((asset) => asset.status === 'Available').length
  );
  readonly maintenanceAssets = computed(
    () => this.assets().filter((asset) => asset.status === 'Maintenance').length
  );

  constructor() {
    this.assetsService.getAssets().subscribe({
      next: (assets) => {
        this.assets.set(assets);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load assets. Please try again later.');
        this.loading.set(false);
      },
    });
  }

  statusClass(status: Asset['status']): string {
    return status.toLowerCase().replaceAll(' ', '-');
  }
}
