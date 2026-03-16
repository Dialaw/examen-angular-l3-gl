import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { EmployeeService } from '../services/employee.service';
import { ServiceService } from '../services/service.service';
import { Employee } from '../models/employee.model';
import { Service } from '../models/service.model';

@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <h2 class="card-title mb-0">Détails de l'employé</h2>
        <button class="btn btn-outline-secondary btn-sm" (click)="goBack()">Retour</button>
      </div>
      @if (employee) {
        <div class="card-body">
          <div class="row">
            <div class="col-md-6">
              <p><strong>ID:</strong> {{ employee.id }}</p>
              <p><strong>Numéro d'enregistrement:</strong> {{ employee.registrationNumber }}</p>
              <p><strong>Nom:</strong> {{ employee.firstName }} {{ employee.lastName }}</p>
              <p><strong>Genre:</strong> {{ employee.gender === 'M' ? 'Masculin' : 'Féminin' }}</p>
              <p><strong>Date de naissance:</strong> {{ employee.birthDate }}</p>
              <p><strong>Date d'embauche:</strong> {{ employee.hireDate }}</p>
            </div>
            <div class="col-md-6">
              <p><strong>Salaire:</strong> {{ employee.salary | number:'1.0-2' }}</p>
              <p><strong>Email:</strong> {{ employee.email }}</p>
              <p><strong>Téléphone:</strong> {{ employee.phone || 'N/A' }}</p>
              <p><strong>Poste:</strong> {{ employee.position }}</p>
              <p><strong>Service:</strong> {{ getServiceName(employee.serviceId) }}</p>
              <p><strong>Manager:</strong> {{ getManagerName(employee.managerId) }}</p>
            </div>
          </div>
        </div>
      }
    </div>
  `
})
export class EmployeeDetailComponent implements OnInit {
  employee: Employee | null = null;
  services: Service[] = [];
  employees: Employee[] = [];

  constructor(
    private route: ActivatedRoute,
    private employeeService: EmployeeService,
    private serviceService: ServiceService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.loadEmployee(id);
      this.loadServices();
      this.loadEmployees();
    }
  }

  loadEmployee(id: number) {
    this.employeeService.getEmployee(id).subscribe({
      next: (data) => this.employee = data,
      error: (err) => console.error('Erreur lors du chargement de l\'employé', err)
    });
  }

  loadServices() {
    this.serviceService.getServices().subscribe({
      next: (data) => this.services = data,
      error: (err) => console.error('Erreur lors du chargement des services', err)
    });
  }

  loadEmployees() {
    this.employeeService.getEmployees().subscribe({
      next: (data) => this.employees = data,
      error: (err) => console.error('Erreur lors du chargement des employés', err)
    });
  }

  getServiceName(serviceId: number): string {
    const service = this.services.find(s => s.id === serviceId);
    return service ? service.name : 'Inconnu';
  }

  getManagerName(managerId?: number): string {
    if (!managerId) return 'Aucun';
    const manager = this.employees.find(e => e.id === managerId);
    return manager ? `${manager.firstName} ${manager.lastName}` : 'Inconnu';
  }

  goBack() {
    window.history.back();
  }
}