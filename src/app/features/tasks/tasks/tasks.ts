import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { TaskService } from '../../../core/services/task.service';
import { Priority, TaskStatus, TaskRequest, Task } from '../../../core/models/task.model';

type FilterTab = 'ALL' | 'TODO' | 'IN_PROGRESS' | 'DONE' | 'OVERDUE';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './tasks.html',
  styleUrls: ['./tasks.css']
})
export class TasksComponent implements OnInit {
  private taskService = inject(TaskService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);


  allTasks: Task[] = [];
  overdueTaskList: Task[] = [];
  loading = true;
  showAddModal = false;
  submitting = false;
  activeTab: FilterTab = 'ALL';
  openMenuId: number | null = null;

  totalTasks = 0;
  completedTasks = 0;
  pendingTasks = 0;
  overdueCount = 0;

  priorities: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
  tabs: FilterTab[] = ['ALL', 'TODO', 'IN_PROGRESS', 'DONE', 'OVERDUE'];

  taskForm = this.fb.group({
    title:       ['', Validators.required],
    description: [''],
    priority:    ['MEDIUM' as Priority, Validators.required],
    dueDate:     ['', Validators.required]
  });

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading = true;
    this.taskService.getAll().pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();       // ← added
      })
    ).subscribe({
      next: tasks => {
        this.allTasks        = tasks;
        this.overdueTaskList = tasks.filter(t => t.overdue);
        this.totalTasks      = tasks.length;
        this.completedTasks  = tasks.filter(t => t.status === 'DONE').length;
        this.overdueCount    = this.overdueTaskList.length;
        this.pendingTasks    = tasks.filter(
          t => t.status === 'TODO' || t.status === 'IN_PROGRESS').length;
        this.cdr.detectChanges();       // ← added
      },
      error: err => {
        console.error('Tasks load error:', err);
        this.cdr.detectChanges();       // ← added (error must also trigger re-render)
      }
    });
  }

  get filteredTasks(): Task[] {
    switch (this.activeTab) {
      case 'TODO':        return this.allTasks.filter(t => t.status === 'TODO');
      case 'IN_PROGRESS': return this.allTasks.filter(t => t.status === 'IN_PROGRESS');
      case 'DONE':        return this.allTasks.filter(t => t.status === 'DONE');
      case 'OVERDUE':     return this.overdueTaskList;
      default:            return this.allTasks;
    }
  }

  get todayTasks(): Task[] {
    const today = new Date().toISOString().split('T')[0];
    return this.filteredTasks.filter(
      t => t.dueDate === today && !t.overdue && t.status !== 'DONE');
  }

  get upcomingTasks(): Task[] {
    const today = new Date().toISOString().split('T')[0];
    return this.filteredTasks.filter(
      t => t.dueDate > today && t.status !== 'DONE');
  }

  get doneTasks(): Task[] {
    return this.filteredTasks.filter(t => t.status === 'DONE');
  }

  setTab(tab: FilterTab): void {
    this.activeTab = tab;
  }

  toggleDone(task: Task): void {
    const newStatus: TaskStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
    this.taskService.updateStatus(task.id, newStatus).subscribe({
      next: updated => {
        const idx = this.allTasks.findIndex(t => t.id === task.id);
        if (idx > -1) this.allTasks[idx] = updated;
        this.recalcStats();
      }
    });
  }

  deleteTask(id: number): void {
    this.taskService.delete(id).subscribe({
      next: () => {
        this.allTasks = this.allTasks.filter(t => t.id !== id);
        this.recalcStats();
        this.openMenuId = null;
      }
    });
  }

  setPriority(priority: Priority): void {
    this.taskForm.patchValue({ priority });
  }

  openAddModal(): void {
    this.taskForm.reset({ priority: 'MEDIUM' });
    this.showAddModal = true;
  }

  closeModal(): void {
    this.showAddModal = false;
  }

  saveTask(): void {
    if (this.taskForm.invalid) return;
    this.submitting = true;
    this.taskService.create(this.taskForm.value as TaskRequest).pipe(
      finalize(() => this.submitting = false)
    ).subscribe({
      next: () => {
        this.closeModal();
        this.loadAll();
      }
    });
  }

  toggleMenu(id: number, event: Event): void {
    event.stopPropagation();
    this.openMenuId = this.openMenuId === id ? null : id;
  }

  closeAllMenus(): void { this.openMenuId = null; }

  private recalcStats(): void {
    this.completedTasks = this.allTasks.filter(t => t.status === 'DONE').length;
    this.overdueCount   = this.allTasks.filter(t => t.overdue).length;
    this.pendingTasks   = this.allTasks.filter(
      t => t.status === 'TODO' || t.status === 'IN_PROGRESS').length;
    this.totalTasks     = this.allTasks.length;
  }

  // ── helpers for template ──
  get today(): string {
    return new Date().toLocaleDateString('en-US',
      { weekday: 'long', day: 'numeric', month: 'long' });
  }

  priorityColor(p: Priority): string {
    return { LOW: '#1D9E75', MEDIUM: '#BA7517', HIGH: '#534AB7', URGENT: '#E24B4A' }[p];
  }

  priorityBg(p: Priority): string {
    return { LOW: '#E1F5EE', MEDIUM: '#FAEEDA', HIGH: '#EEEDFE', URGENT: '#FCEBEB' }[p];
  }

  priorityText(p: Priority): string {
    return { LOW: '#0F6E56', MEDIUM: '#854F0B', HIGH: '#3C3489', URGENT: '#A32D2D' }[p];
  }

  statusBg(s: TaskStatus): string {
    return { TODO:'#F1EFE8', IN_PROGRESS:'#E6F1FB', DONE:'#E1F5EE', CANCELLED:'#F1EFE8' }[s];
  }

  statusText(s: TaskStatus): string {
    return { TODO:'#5F5E5A', IN_PROGRESS:'#185FA5', DONE:'#0F6E56', CANCELLED:'#5F5E5A' }[s];
  }

  statusLabel(s: TaskStatus): string {
    return { TODO:'To Do', IN_PROGRESS:'In Progress', DONE:'Done', CANCELLED:'Cancelled' }[s];
  }

  dueDateLabel(t: Task): string {
    if (t.overdue) {
      const days = Math.floor((Date.now() - new Date(t.dueDate).getTime())
        / (1000 * 60 * 60 * 24));
      return `Was due ${t.dueDate} · ${days} day${days > 1 ? 's' : ''} ago`;
    }
    const diff = Math.ceil((new Date(t.dueDate).getTime() - Date.now())
      / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Due today';
    if (diff === 1) return 'Due tomorrow';
    return `Due ${t.dueDate} · in ${diff} days`;
  }

  accentColor(t: Task): string {
    if (t.overdue)             return '#E24B4A';
    if (t.status === 'DONE')   return '#1D9E75';
    return this.priorityColor(t.priority);
  }

  trackTask(_: number, t: Task) { return t.id; }
}