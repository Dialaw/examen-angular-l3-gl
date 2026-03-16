export interface Service {
  id: number;
  name: string;
  budget: number;
  departmentId: number;
  chiefId?: number;
}