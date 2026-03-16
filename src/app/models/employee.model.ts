export interface Employee {
  id: number;
  registrationNumber: string;
  firstName: string;
  lastName: string;
  gender: 'M' | 'F';
  birthDate: string;
  hireDate: string;
  salary: number;
  email: string;
  phone?: string;
  position: string;
  serviceId: number;
  managerId?: number;
  service?: { id: number; name: string };
  department?: { id: number; name: string; location: string };
  manager?: { id: number; firstName: string; lastName: string };
}