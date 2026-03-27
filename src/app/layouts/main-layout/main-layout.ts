import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Sidebar } from "../../shared/components/sidebar/sidebar";
import { HeaderComponent } from "../../shared/components/header/header";

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, Sidebar, HeaderComponent],
  templateUrl: './main-layout.html',
})
export class MainLayout {
  today = new Date();
}
