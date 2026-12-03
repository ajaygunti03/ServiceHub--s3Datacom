import { Injectable,inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable,map } from 'rxjs';
import { TeamMember } from '../models/availability.model';




@Injectable({
  providedIn: 'root',
})
export class Availability {

  private readonly http = inject(HttpClient);

  // private readonly apiUrl = '/data/availability.json';
  private readonly apiUrl = 'http://localhost:3000/api/availability';

  getAvailability(): Observable<TeamMember[]> {
    return this.http.get<{ success: boolean; data: TeamMember[] }>(this.apiUrl).pipe(
      map((response) => response.data)
    );
  }

}
