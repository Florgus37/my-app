// src/app/app.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Для *ngIf и т.д.
import { HttpClient, HttpClientModule } from '@angular/common/http'; // Для HTTP-запросов

// Импортируем Material-компоненты
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

// Интерфейсы (лучше вынести в отдельный файл, но для простоты здесь)
interface AuthSettingResponse {
  enabled: boolean;
  success?: boolean;
  error?: string;
}

interface LoginResponse {
  // message?: string;
  // user?: any;
  error?: any;
}

@Component({
  selector: 'app-root',
  standalone: true, // <-- Указываем, что это standalone компонент
  imports: [
    CommonModule,       // <-- Добавляем CommonModule для *ngIf
    HttpClientModule,   // <-- Добавляем HttpClientModule для HttpClient
    MatSlideToggleModule, // <-- Добавляем Material-модули
    MatButtonModule,
    MatCardModule
  ],
  template: `
    <mat-card style="max-width: 400px; margin: 2rem auto;">
      <mat-card-header>
        <mat-card-title>Управление Авторизацией</mat-card-title>
      </mat-card-header>

      <mat-card-content>
        <p>Состояние авторизации: {{ authEnabled ? 'ВКЛЮЧЕНА' : 'ВЫКЛЮЧЕНА' }}</p>

        <mat-slide-toggle
          [checked]="authEnabled"
          (change)="onToggleChange($event)">
          Разрешить логин
        </mat-slide-toggle>

        <div style="margin-top: 1rem;">
          <button mat-raised-button color="primary" (click)="simulateLogin()">Выполнить Логин</button>
        </div>

        <div style="margin-top: 1rem;" *ngIf="loginResult">
          <h4>Результат логина:</h4>
          <pre>{{ loginResult | json }}</pre>
        </div>
      </mat-card-content>
    </mat-card>
  `,
  styles: [
    `
    /* Дополнительные стили, если нужно */
    `
  ]
})
export class AppComponent implements OnInit {
  authEnabled: boolean = false;
  loginResult: any = null;
  private readonly baseUrl = 'https://dyxure-appjournalback-bbda.twc1.net'; // Адрес вашего Node.js сервера

  constructor(private http: HttpClient) {} // Инъекция HttpClient

  ngOnInit() {
    this.loadAuthSetting();
  }

  loadAuthSetting() {
    this.http.get<AuthSettingResponse>(`${this.baseUrl}/settings/auth`).subscribe({
      next: (response) => {
        this.authEnabled = response.enabled;
        console.log('Initial auth setting loaded:', this.authEnabled);
      },
      error: (error) => {
        console.error('Error loading auth setting:', error);
        this.authEnabled = true; // Значение по умолчанию
      }
    });
  }

  onToggleChange(event: any) { // Типизация может отличаться в standalone, используем any или MatSlideToggleChange после импорта
    const newValue: boolean = event.checked;
    this.setAuthSetting(newValue);
  }

  setAuthSetting(enabled: boolean) {
    this.http.post<AuthSettingResponse>(`${this.baseUrl}/settings/auth`, { enabled }).subscribe({
      next: (response) => {
        if (response.success !== undefined) {
          this.authEnabled = response.enabled;
          console.log('Auth setting updated successfully to:', this.authEnabled);
        } else {
          console.warn('Unexpected response structure on POST /settings/auth:', response);
          this.loadAuthSetting();
        }
      },
      error: (error) => {
        console.error('Error updating auth setting:', error);
        // Здесь можно откатить UI, если не удалось
        // this.authEnabled = !enabled;
      }
    });
  }

  simulateLogin() {
    this.http.post<LoginResponse>(`${this.baseUrl}/login`, { username: 'test', password: 'test' }).subscribe({
      next: (response) => {
        this.loginResult = { success: true, response };
        console.log('Login response:', response);
      },
      error: (error) => {
        this.loginResult = { success: false, error: error.error || error.message };
        console.error('Login error:', error);
      }
    });
  }
}