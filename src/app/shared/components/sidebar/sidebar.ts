import { Component } from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SIDEBAR_MENU, SidebarItem } from './sidebar.menu';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.html'
})
export class Sidebar {

  menu: SidebarItem[] = SIDEBAR_MENU;

  collapsed = false;

  toggleSidebar() {
    this.collapsed = !this.collapsed;
  }

}