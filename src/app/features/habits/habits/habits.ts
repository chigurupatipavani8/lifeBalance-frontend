import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HabitService } from '../../../core/services/habit.service';
import { HabitDashboardItem, HabitWeeklyOverviewResponse } from '../../../core/models/habit.model';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-habits',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './habits.html',
  styleUrls: ['./habits.css']
})
export class HabitsComponent implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  private habitService = inject(HabitService);
  private fb = inject(FormBuilder);

  overview: HabitWeeklyOverviewResponse | null = null;
  loading = true;
  showAddModal = false;
  submitting = false;

  // week day labels for the dots
  weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  emojis = ['🧘', '💧', '📚', '🏃', '🥗', '😴', '✍️', '🎯', '💪', '🌿'];

  frequencyOptions: Array<'DAILY' | 'WEEKLY' | 'CUSTOM'> = ['DAILY', 'WEEKLY', 'CUSTOM'];

  habitForm = this.fb.group({
    name:            ['', Validators.required],
    emoji:           ['🧘', Validators.required],
    description:     [''],
    frequencyType:   ['DAILY' as 'DAILY' | 'WEEKLY' | 'CUSTOM', Validators.required],
    targetFrequency: [1, [Validators.required, Validators.min(1)]]
  });
  get today(): string {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long', day: 'numeric', month: 'long'
    });
  }
  
  get bestStreak(): number {
    if (!this.overview) return 0;
    return Math.max(...this.overview.habits.map(h => h.currentStreak), 0);
  }

  ngOnInit(): void {
    this.loadOverview();
  }

  loadOverview(): void {
    this.loading = true;
    this.habitService.getWeeklyOverview().pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();             // ← force re-render
      })
    ).subscribe({
      next: data => {
        this.overview = data;
        this.cdr.detectChanges();             // ← and here too
      },
      error: err => console.error(err)
    });
  }

  toggleHabit(habit: HabitDashboardItem): void {
    if (habit.completedToday) {
      // optimistic UI — backend undo log call would go here
      habit.completedToday = false;
      habit.currentStreak = Math.max(0, habit.currentStreak - 1);
    } else {
      this.habitService.logHabit(habit.habitId).subscribe({
        next: () => {
          habit.completedToday = true;
          habit.currentStreak += 1;
        }
      });
    }
  }

  getAccentColor(rate: number): string {
    if (rate >= 0.75) return '#1D9E75';    // teal  — great
    if (rate >= 0.4)  return '#BA7517';    // amber — ok
    return '#A32D2D';                       // red   — needs work
  }

  getWeekDots(rate: number): boolean[] {
    // approximate visual — how many of 7 days were completed this week
    const filled = Math.round(rate * 7);
    return Array.from({ length: 7 }, (_, i) => i < filled);
  }

  selectEmoji(emoji: string): void {
    this.habitForm.patchValue({ emoji });
  }

  setFrequency(freq: 'DAILY' | 'WEEKLY' | 'CUSTOM'): void {
    this.habitForm.patchValue({ frequencyType: freq });
  }

  openAddModal(): void {
    this.habitForm.reset({
      emoji: '🧘',
      frequencyType: 'DAILY',
      targetFrequency: 1
    });
    this.showAddModal = true;
  }

  closeModal(): void {
    this.showAddModal = false;
  }

  saveHabit(): void {
    if (this.habitForm.invalid) return;
    this.submitting = true;
    this.habitService.create(this.habitForm.value as any).subscribe({
      next: () => {
        this.submitting = false;
        this.closeModal();
        this.loadOverview();
      },
      error: () => this.submitting = false
    });
  }

  trackHabit(_: number, h: HabitDashboardItem) { return h.habitId; }
}