import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ServiceRequestsComponent } from './features/service-requests/service-requests.component';
import { Assets } from './features/assets/assets';
import { AboutComponent } from './features/about/about.component';
import { SRDetails } from './features/srdetails/srdetails';
import { Projects } from './features/projects/projects';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, title: 'ServiceHub | Dashboard' },
  { path: 'service-requests', component: ServiceRequestsComponent, title: 'ServiceHub | Service Requests' },
  { path: 'service-requests/:id', component: SRDetails, title: 'ServiceHub | Service Requests' },
  { path: 'assets', component: Assets, title: 'ServiceHub | Assets' },
  { path: 'about', component: AboutComponent, title: 'ServiceHub | About' },
  { path: 'projects', component: Projects, title: 'ServiceHub | Projects' },
  { path: '**', redirectTo: '' }
];
