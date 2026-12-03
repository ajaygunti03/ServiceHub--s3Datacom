import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Project } from '../models/project.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/projects';

  getProjects(): Observable<Project[]> {
    return this.http.get<{ success: boolean; data: Project[] }>(this.apiUrl).pipe(
      map((response) => response.data)
    );
  }

  getProjectById(id: number): Observable<Project> {
    return this.http.get<{ success: boolean; data: Project }>(`${this.apiUrl}/${id}`).pipe(
      map((response) => response.data)
    );
  }

  createProject(project: Project): Observable<Project> {
    return this.http.post<{ success: boolean; data: Project }>(this.apiUrl, project).pipe(
      map((response) => response.data)
    );
  }

  updateProject(id: number, project: Project): Observable<Project> {
    return this.http.put<{ success: boolean; data: Project }>(`${this.apiUrl}/${id}`, project).pipe(
      map((response) => response.data)
    );
  }

  deleteProject(id: number): Observable<void> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`).pipe(
      map(() => undefined)
    );
  }
}
