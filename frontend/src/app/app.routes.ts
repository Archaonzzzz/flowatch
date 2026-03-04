import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { SecurityDashboardComponent } from './components/security-dashboard/security-dashboard.component';
import { TestReportsComponent } from './components/test-reports/test-reports.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { AuthGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { 
    path: 'dashboard', 
    component: DashboardComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'security', 
    component: SecurityDashboardComponent,
    canActivate: [AuthGuard]
  },
  { 
    path: 'tests', 
    component: TestReportsComponent,
    canActivate: [AuthGuard]
  }
];
