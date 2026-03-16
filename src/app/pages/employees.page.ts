import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EmployeeService } from '../services/employee.service';
import { ServiceService } from '../services/service.service';
import { Employee } from '../models/employee.model';
import { Service } from '../models/service.model';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2>Employés</h2>
      <div>
        <button class="btn btn-outline-secondary me-2" (click)="showNoManager = !showNoManager">
          {{ showNoManager ? 'Masquer' : 'Afficher' }} sans manager
        </button>
        <button class="btn btn-primary" (click)="showAddForm = !showAddForm">
          {{ showAddForm ? 'Annuler' : 'Ajouter un employé' }}
        </button>
      </div>
    </div>

    @if (showNoManager) {
      <div class="card mb-4">
        <div class="card-body">
          <h5 class="card-title">Employés sans manager</h5>
          <ul class="list-group">
            @for (emp of employeesNoManager; track emp.id) {
              <li class="list-group-item">{{ emp.firstName }} {{ emp.lastName }}</li>
            }
          </ul>
        </div>
      </div>
    }

    <div class="row mb-4">
      <div class="col-md-6">
        <label class="form-label">Salaire minimum</label>
        <div class="input-group">
          <input class="form-control" type="number" [(ngModel)]="minSalary" name="minSalary" />
          <button class="btn btn-outline-secondary" type="button" (click)="filterBySalary()">Filtrer</button>
        </div>
      </div>
    </div>

    <div class="table-responsive">
      <table class="table table-striped table-hover align-middle">
        <thead class="table-light">
          <tr>
            <th>ID</th>
            <th>Nom</th>
            <th>Poste</th>
            <th>Salaire</th>
            <th>Service / Département</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (emp of employees; track emp.id) {
            <tr>
              <td>{{ emp.id }}</td>
              <td>{{ emp.firstName }} {{ emp.lastName }}</td>
              <td>{{ emp.position }}</td>
              <td>{{ emp.salary | number:'1.0-2' }}</td>
              <td>{{ emp.service?.name || 'N/A' }} / {{ emp.department?.name || 'N/A' }}</td>
              <td class="text-end">
                <button class="btn btn-sm btn-info me-1" (click)="viewDetails(emp.id)">Détails</button>
                <button class="btn btn-sm btn-danger" (click)="deleteEmployee(emp.id)">Supprimer</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    @if (showAddForm) {
      <div class="card mb-4">
        <div class="card-body">
        <h5 class="card-title">Nouvel employé</h5>          
          @if (errorMessage) {
            <div class="alert alert-danger alert-dismissible">{{ errorMessage }}</div>
          }
                  <form (ngSubmit)="addEmployee()" #form="ngForm">
          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">Numéro d'enregistrement</label>
              <input class="form-control" type="text" [(ngModel)]="newEmployee.registrationNumber" name="registrationNumber" required #registrationNumber="ngModel" />
              @if (registrationNumber.invalid && registrationNumber.touched) {
                <div class="invalid-feedback d-block">Le numéro est obligatoire.</div>
              }
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Email</label>
              <input class="form-control" type="email" [(ngModel)]="newEmployee.email" name="email" required #email="ngModel" />
              @if (email.invalid && email.touched) {
                <div class="invalid-feedback d-block">Email valide requis.</div>
              }
            </div>
          </div>

          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">Prénom</label>
              <input class="form-control" type="text" [(ngModel)]="newEmployee.firstName" name="firstName" required #firstName="ngModel" />
              @if (firstName.invalid && firstName.touched) {
                <div class="invalid-feedback d-block">Le prénom est obligatoire.</div>
              }
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Nom</label>
              <input class="form-control" type="text" [(ngModel)]="newEmployee.lastName" name="lastName" required #lastName="ngModel" />
              @if (lastName.invalid && lastName.touched) {
                <div class="invalid-feedback d-block">Le nom est obligatoire.</div>
              }
            </div>
          </div>

          <div class="row">
            <div class="col-md-4 mb-3">
              <label class="form-label">Genre</label>
              <select class="form-select" [(ngModel)]="newEmployee.gender" name="gender" required>
                <option value="M">Masculin</option>
                <option value="F">Féminin</option>
              </select>
            </div>
            <div class="col-md-4 mb-3">
              <label class="form-label">Date de naissance</label>
              <input class="form-control" type="date" [(ngModel)]="newEmployee.birthDate" name="birthDate" required />
            </div>
            <div class="col-md-4 mb-3">
              <label class="form-label">Date d'embauche</label>
              <input class="form-control" type="date" [(ngModel)]="newEmployee.hireDate" name="hireDate" required />
            </div>
          </div>

          <div class="row">
            <div class="col-md-4 mb-3">
              <label class="form-label">Salaire</label>
              <input class="form-control" type="number" [(ngModel)]="newEmployee.salary" name="salary" required min="0.01" #salary="ngModel" />
              @if (salary.invalid && salary.touched) {
                <div class="invalid-feedback d-block">Le salaire doit être supérieur à 0.</div>
              }
            </div>
            <div class="col-md-4 mb-3">
              <label class="form-label">Poste</label>
              <input class="form-control" type="text" [(ngModel)]="newEmployee.position" name="position" required #position="ngModel" />
              @if (position.invalid && position.touched) {
                <div class="invalid-feedback d-block">Le poste est obligatoire.</div>
              }
            </div>
            <div class="col-md-4 mb-3">
              <label class="form-label">Téléphone</label>
              <input class="form-control" type="tel" [(ngModel)]="newEmployee.phone" name="phone" />
            </div>
          </div>

          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">Service</label>
              <select class="form-select" [(ngModel)]="newEmployee.serviceId" name="serviceId" required #serviceId="ngModel">
                <option [ngValue]="null">-- Sélectionner --</option>
                @for (serv of services; track serv.id) {
                  <option [value]="serv.id">{{ serv.name }}</option>
                }
              </select>
              @if (serviceId.invalid && serviceId.touched) {
                <div class="invalid-feedback d-block">Le service est obligatoire.</div>
              }
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Manager</label>
              <select class="form-select" [(ngModel)]="newEmployee.managerId" name="managerId">
                <option [ngValue]="null">Aucun</option>
                @for (emp of employees; track emp.id) {
                  <option [value]="emp.id">{{ emp.firstName }} {{ emp.lastName }}</option>
                }
              </select>
            </div>
          </div>

          <button class="btn btn-success me-2" type="submit" [disabled]="form.invalid">Ajouter</button>
          <button class="btn btn-secondary" type="button" (click)="showAddForm = false">Annuler</button>
        </form>
      </div>
    </div>
    }

    @if (showDeleteModal) {
      <div class="modal show d-block" style="background-color: rgba(0,0,0,0.5);">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header bg-danger text-white">
              <h5 class="modal-title">Confirmation de suppression</h5>
            </div>
            <div class="modal-body">
              <p>Êtes-vous <strong>sûr</strong> de vouloir supprimer cet employé ?</p>
              <p class="text-muted">Cette action est <strong>irréversible</strong>.</p>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="cancelDelete()">Annuler</button>
              <button type="button" class="btn btn-danger" (click)="confirmDelete()">Supprimer</button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f2f2f2; }
    .error { color: red; font-size: 0.8em; }
  `]
})
export class EmployeesComponent implements OnInit {
  employees: Employee[] = [];
  services: Service[] = [];
  employeesNoManager: Employee[] = [];
  showAddForm = false;
  showNoManager = false;
  showDeleteModal = false;
  selectedDeleteId: number | null = null;
  minSalary = 0;
  errorMessage: string | null = null;
  newEmployee: Omit<Employee, 'id'> = {
    registrationNumber: '',
    firstName: '',
    lastName: '',
    gender: 'M',
    birthDate: '',
    hireDate: '',
    salary: 0,
    email: '',
    phone: '',
    position: '',
    serviceId: 0
  };

  constructor(
    private employeeService: EmployeeService,
    private serviceService: ServiceService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadEmployees();
    this.loadServices();
    this.loadEmployeesNoManager();
  }

  loadEmployees() {
    this.employeeService.getEmployeesDetails().subscribe({
      next: (data) => this.employees = data,
      error: (err) => console.error('Erreur lors du chargement des employés', err)
    });
  }

  loadServices() {
    this.serviceService.getServices().subscribe({
      next: (data) => this.services = data,
      error: (err) => console.error('Erreur lors du chargement des services', err)
    });
  }

  loadEmployeesNoManager() {
    this.employeeService.getEmployeesNoManager().subscribe({
      next: (data) => this.employeesNoManager = data,
      error: (err) => console.error('Erreur lors du chargement des employés sans manager', err)
    });
  }

  getServiceName(serviceId: number): string {
    const service = this.services.find(s => s.id === serviceId);
    return service ? service.name : 'Inconnu';
  }

  addEmployee() {
    this.errorMessage = null;
    console.log('Tentative d\'ajout employé:', this.newEmployee);
    if (!this.newEmployee.firstName || !this.newEmployee.lastName || !this.newEmployee.email || !this.newEmployee.serviceId) {
      this.errorMessage = 'Veuillez remplir tous les champs obligatoires';
      return;
    }
    this.employeeService.createEmployee(this.newEmployee).subscribe({
      next: (response) => {
        console.log('Employé ajouté avec succès:', response);
        this.loadEmployees();
        this.showAddForm = false;
        this.errorMessage = null;
        this.newEmployee = {
          registrationNumber: '',
          firstName: '',
          lastName: '',
          gender: 'M',
          birthDate: '',
          hireDate: '',
          salary: 0,
          email: '',
          phone: '',
          position: '',
          serviceId: 0
        };
      },
      error: (err) => {
        console.error('Erreur lors de l\'ajout de l\'employé:', err);
        this.errorMessage = this.formatServerError(err) || 'Impossible d\'ajouter l\'employé';
      }
    });
  }

  private formatServerError(err: any): string {
    const msg = err?.error?.message ?? err?.message;
    if (!msg) return '';

    if (typeof msg === 'string') {
      try {
        const parsed = JSON.parse(msg);
        if (Array.isArray(parsed)) {
          return parsed
            .map((issue: any) => issue.message || JSON.stringify(issue))
            .join(' | ');
        }
      } catch {
        // not JSON, ignore
      }
      return msg;
    }

    if (typeof msg === 'object') {
      return JSON.stringify(msg);
    }

    return String(msg);
  }

  deleteEmployee(id: number) {
    this.selectedDeleteId = id;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.selectedDeleteId !== null) {
      this.employeeService.deleteEmployee(this.selectedDeleteId).subscribe({
        next: () => {
          this.loadEmployees();
          this.showDeleteModal = false;
          this.selectedDeleteId = null;
        },
        error: (err) => console.error('Erreur lors de la suppression de l\'employé', err)
      });
    }
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.selectedDeleteId = null;
  }

  viewDetails(id: number) {
    this.router.navigate(['/employees', id]);
  }

  filterBySalary() {
    if (this.minSalary > 0) {
      this.employeeService.getEmployeesBySalary(this.minSalary).subscribe({
        next: (data) => this.employees = data,
        error: (err) => console.error('Erreur lors du filtrage par salaire', err)
      });
    } else {
      this.loadEmployees();
    }
  }
}