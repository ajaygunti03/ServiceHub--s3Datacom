import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable,map } from 'rxjs';
import { RequestCategory } from '../models/categories.model';
@Injectable({
  providedIn: 'root',
})
export class Categories {

  private readonly http = inject(HttpClient);

  // private readonly apiUrl = '/data/category.json';
  private readonly apiUrl = 'http://localhost:3000/api/category';


  getCategories(): Observable<RequestCategory[]> {
      return this.http.get<{ success: boolean; data: RequestCategory[] }>(this.apiUrl).pipe(
        map((response) => response.data)
      );
    }
  
}
