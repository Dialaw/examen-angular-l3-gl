import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServiceService } from '../services/service.service';
import { DepartmentService } from '../services/department.service';
import { Service } from '../models/service.model';
import { Department } from '../models/department.model';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2>Services</h2>
      <button class="btn btn-primary" (click)="showAddForm = !showAddForm">
        {{ showAddForm ? 'Annuler' : 'Ajouter un service' }}
      </button>
    </div>

    @if (showAddForm) {
      <div class="card mb-4">
        <div class="card-body">
          <h5 class="card-title">Nouveau service</h5>
          
          @if (errorMessage) {
            <div class="alert alert-danger">{{ errorMessage }}</div>
          }
          
          <form (ngSubmit)="addService()" #form="ngForm">
            <div class="mb-3">
              <label class="form-label">Nom</label>
              <input class="form-control" type="text" [(ngModel)]="newService.name" name="name" required #name="ngModel" />
              @if (name.invalid && name.touched) {
                <div class="invalid-feedback d-block">Le nom est obligatoire.</div>
              }
            </div>

            <div class="mb-3">
              <label class="form-label">Budget</label>
              <input class="form-control" type="number" [(ngModel)]="newService.budget" name="budget" required #budget="ngModel" />
              @if (budget.invalid && budget.touched) {
                <div class="invalid-feedback d-block">Le budget est obligatoire.</div>
              }
            </div>

            <div class="mb-3">
              <label class="form-label">Département</label>
              <select class="form-select" [(ngModel)]="newService.departmentId" name="departmentId" required #dept="ngModel">
                <option [ngValue]="null">-- Sélectionner --</option>
                @for (d of departments; track d.id) {
                  <option [value]="d.id">{{ d.name }}</option>
                }
              </select>
              @if (dept.invalid && dept.touched) {
                <div class="invalid-feedback d-block">Le département est obligatoire.</div>
              }
            </div>

            <button class="btn btn-success me-2" type="submit" [disabled]="form.invalid">Ajouter</button>
            <button class="btn btn-secondary" type="button" (click)="showAddForm = false">Annuler</button>
          </form>
        </div>
      </div>
    }

    <div class="table-responsive">
      <table class="table table-striped table-hover align-middle">
        <thead class="table-light">
          <tr>
            <th>ID</th>
            <th>Nom</th>
            <th>Budget</th>
            <th>Département</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (serv of services; track serv.id) {
            <tr>
              <td>{{ serv.id }}</td>
              <td>{{ serv.name }}</td>
              <td>{{ serv.budget | number:'1.0-2' }}</td>
              <td>{{ getDepartmentName(serv.departmentId) }}</td>
              <td class="text-end">
                <button class="btn btn-sm btn-danger" (click)="deleteService(serv.id)">Supprimer</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    @if (showDeleteModal) {
      <div class="modal show d-block" style="background-color: rgba(0,0,0,0.5);">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header bg-danger text-white">
              <h5 class="modal-title">Confirmation de suppression</h5>
            </div>
            <div class="modal-body">
              <p>Êtes-vous <strong>sûr</strong> de vouloir supprimer ce service ?</p>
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
  `]
})
export class ServicesComponent implements OnInit {
  services: Service[] = [];
  departments: Department[] = [];
  showAddForm = false;
  showDeleteModal = false;
  selectedDeleteId: number | null = null;
  errorMessage: string | null = null;
  newService: Omit<Service, 'id'> = { name: '', budget: 0, departmentId: 0 };

  constructor(private serviceService: ServiceService, private departmentService: DepartmentService) {}

  ngOnInit() {
    this.loadServices();
    this.loadDepartments();
  }

  loadServices() {
    this.serviceService.getServices().subscribe({
      next: (data) => this.services = data,
      error: (err) => console.error('Erreur lors du chargement des services', err)
    });
  }

  loadDepartments() {
    this.departmentService.getDepartments().subscribe({
      next: (data) => this.departments = data,
      error: (err) => console.error('Erreur lors du chargement des départements', err)
    });
  }

  getDepartmentName(deptId: number): string {
    const dept = this.departments.find(d => d.id === deptId);
    return dept ? dept.name : 'Inconnu';
  }

  addService() {
    console.log('Tentative d\'ajout:', this.newService);
    if (!this.newService.name || !this.newService.budget || !this.newService.departmentId) {
      alert('Tous les champs sont obligatoires');
      return;
    }
    this.serviceService.createService(this.newService).subscribe({
      next: (response) => {
        console.log('Service ajouté avec succès:', response);
        this.loadServices();
        this.showAddForm = false;
        this.newService = { name: '', budget: 0, departmentId: 0 };
      },
      error: (err) => {
        console.error('Erreur lors de l\'ajout du service:', err);
        alert('Erreur: ' + (err?.error?.message || err?.message || 'Impossible d\'ajouter le service'));
      }
    });
  }

  deleteService(id: number) {
    this.selectedDeleteId = id;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.selectedDeleteId !== null) {
      this.serviceService.deleteService(this.selectedDeleteId).subscribe({
        next: () => {
          this.loadServices();
          this.showDeleteModal = false;
          this.selectedDeleteId = null;
        },
        error: (err) => console.error('Erreur lors de la suppression du service', err)
      });
    }
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.selectedDeleteId = null;
  }
}