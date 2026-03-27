import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Task, TaskRequest, TaskDashboardResponse, TaskStatus } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  private base = 'http://localhost:8080/api/tasks';

  getAll(): Observable<Task[]> {
    return this.http.get<Task[]>(this.base);
  }

  getDashboard(): Observable<TaskDashboardResponse> {
    return this.http.get<TaskDashboardResponse>(`${this.base}/dashboard`);
  }

  getOverdue(): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.base}/overdue`);
  }

  getUpcoming(days = 7): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.base}/upcoming`, {
      params: new HttpParams().set('days', days)
    });
  }

  getByStatus(status: TaskStatus): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.base}/status/${status}`);
  }

  create(req: TaskRequest): Observable<Task> {
    return this.http.post<Task>(this.base, req);
  }

  update(id: number, req: TaskRequest): Observable<Task> {
    return this.http.put<Task>(`${this.base}/${id}`, req);
  }

  updateStatus(id: number, status: TaskStatus): Observable<Task> {
    return this.http.patch<Task>(`${this.base}/${id}/status`, { status });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}