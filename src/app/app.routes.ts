import { Routes } from '@angular/router';

import { Chat } from './features/ai-chat/chat/chat';
import { Insights } from './features/insights/insights/insights';
import { MainLayout } from './layouts/main-layout/main-layout';
import { Dashboard } from './features/dashboard/dashboard/dashboard';
import { AuthGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/login-component/login-component';
import { HabitsComponent } from './features/habits/habits/habits';
import { TasksComponent } from './features/tasks/tasks/tasks';
import { JournalComponent } from './features/journal/journal/journal';

export const routes: Routes = [
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: 'dashboard',
        component: Dashboard,
        canActivate: [AuthGuard],
      },
      { path: 'habits', component: HabitsComponent, canActivate: [AuthGuard] },
      { path: 'tasks', component: TasksComponent, canActivate: [AuthGuard] },
      { path: 'journal', component: JournalComponent, canActivate: [AuthGuard] },
      { path: 'ai-coach', component: Chat, canActivate: [AuthGuard] },
      { path: 'insights', component: Insights, canActivate: [AuthGuard] },
    ],
    canActivate: [AuthGuard]
  },
];
