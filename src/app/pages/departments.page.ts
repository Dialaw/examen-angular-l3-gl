import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DepartmentService } from '../services/department.service';
import { Department } from '../models/department.model';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2>Départements</h2>
      <button class="btn btn-primary" (click)="showAddForm = !showAddForm">
        {{ showAddForm ? 'Annuler' : 'Ajouter un département' }}
      </button>
    </div>

    @if (showAddForm) {
      <div class="card mb-4">
        <div class="card-body">
          <h5 class="card-title">Nouveau département</h5>
          <form (ngSubmit)="addDepartment()" #form="ngForm">
            <div class="mb-3">
              <label class="form-label">Nom</label>
              <input class="form-control" type="text" [(ngModel)]="newDepartment.name" name="name" required #name="ngModel" />
              @if (name.invalid && name.touched) {
                <div class="invalid-feedback d-block">Le nom est obligatoire.</div>
              }
            </div>

            <div class="mb-3">
              <label class="form-label">Localisation</label>
              <input class="form-control" type="text" [(ngModel)]="newDepartment.location" name="location" required #location="ngModel" />
              @if (location.invalid && location.touched) {
                <div class="invalid-feedback d-block">La localisation est obligatoire.</div>
              }
            </div>

            <button class="btn btn-success me-2" type="submit" [disabled]="form.invalid">Ajouter</button>
            <button class="btn btn-secondary" type="button" (click)="showAddForm = false">Annuler</button>
          </form>
        </div>
      </div>
    }

    @if (departments.length === 0) {
      <div class="alert alert-info">Aucun département trouvé. Ajoutez-en un en utilisant le bouton ci-dessus.</div>
    }

    @if (errorMessage) {
      <div class="alert alert-danger">{{ errorMessage }}</div>
    }

    @if (departments.length > 0) {
      <div class="table-responsive">
        <table class="table table-striped table-hover align-middle">
          <thead class="table-light">
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Localisation</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (dept of departments; track dept.id) {
              <tr>
                <td>{{ dept.id }}</td>
                <td>{{ dept.name }}</td>
                <td>{{ dept.location }}</td>
                <td class="text-end">
                  <button class="btn btn-sm btn-danger" (click)="deleteDepartment(dept.id)">Supprimer</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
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
              <p>Êtes-vous <strong>sûr</strong> de vouloir supprimer ce département ?</p>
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
  styles: [``]
})
export class DepartmentsComponent implements OnInit {
  departments: Department[] = [];
  showAddForm = false;
  showDeleteModal = false;
  selectedDeleteId: number | null = null;
  newDepartment: Omit<Department, 'id'> = { name: '', location: '' };
  errorMessage: string | null = null;

  constructor(private departmentService: DepartmentService) {}

  ngOnInit() {
    this.loadDepartments();
  }

  loadDepartments() {
    this.errorMessage = null;
    this.departmentService.getDepartments().subscribe({
      next: (data) => this.departments = data,
      error: (err) => {
        console.error('Erreur lors du chargement des départements', err);
        this.errorMessage = err?.message || 'Impossible de charger les départements.';
      }
    });
  }

  addDepartment() {
    this.departmentService.createDepartment(this.newDepartment).subscribe({
      next: () => {
        this.loadDepartments();
        this.showAddForm = false;
        this.newDepartment = { name: '', location: '' };
      },
      error: (err) => console.error('Erreur lors de l\'ajout du département', err)
    });
  }

  deleteDepartment(id: number) {
    this.selectedDeleteId = id;
    this.showDeleteModal = true;
  }

  confirmDelete() {
    if (this.selectedDeleteId !== null) {
      this.departmentService.deleteDepartment(this.selectedDeleteId).subscribe({
        next: () => {
          this.loadDepartments();
          this.showDeleteModal = false;
          this.selectedDeleteId = null;
        },
        error: (err) => console.error('Erreur lors de la suppression du département', err)
      });
    }
  }

  cancelDelete() {
    this.showDeleteModal = false;
    this.selectedDeleteId = null;
  }
}