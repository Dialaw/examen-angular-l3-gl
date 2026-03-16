import { Routes } from '@angular/router';
import { DepartmentsComponent } from './pages/departments.page';
import { ServicesComponent } from './pages/services.page';
import { EmployeesComponent } from './pages/employees.page';
import { EmployeeDetailComponent } from './pages/employee-detail.page';

export const routes: Routes = [
  { path: '', redirectTo: '/departments', pathMatch: 'full' },
  { path: 'departments', component: DepartmentsComponent },
  { path: 'services', component: ServicesComponent },
  { path: 'employees', component: EmployeesComponent },
  { path: 'employees/:id', component: EmployeeDetailComponent }
];
