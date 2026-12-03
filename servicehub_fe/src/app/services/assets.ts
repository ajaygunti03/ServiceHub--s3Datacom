
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Asset } from '../models/assets.model';

@Injectable({
  providedIn: 'root',
})
export class AssetsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/assets';

  getAssets(): Observable<Asset[]> {
     return this.http.get<{ success: boolean; data: Asset[] }>(this.apiUrl).pipe(
       map((response) => response.data)
     );
   }
  }
