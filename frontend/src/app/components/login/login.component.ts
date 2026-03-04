import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';

interface DemoAccount {
  name: string;
  email: string;
  role: string;
  avatar: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  email = '';
  password = '';
  error = '';
  loading = false;

  demoAccounts: DemoAccount[] = [
    { name: 'John Developer', email: 'john@flowatch.dev', role: 'Developer', avatar: '👨‍💻' },
    { name: 'Jane Admin', email: 'jane@flowatch.dev', role: 'Admin', avatar: '👩‍💼' }
  ];

  constructor(
    private authService: AuthService,
    private router: Router,
    public themeService: ThemeService
  ) {}

  ngOnInit(): void {
    // FORCE CLEAR session saat masuk halaman login
    // Ini mencegah data demo lama tertinggal

    // Cek jika sudah login (setelah clear, harusnya false)
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit(): void {
    if (!this.email || !this.password) {
      this.error = 'Please enter email and password';
      return;
    }

    this.loading = true;
    this.error = '';

    console.log('🔑 Attempting login with:', this.email);

    this.authService.login(this.email, this.password).subscribe({
      next: (response) => {
        this.loading = false;
        console.log('✅ Login success:', response.user);
        console.log('🎭 Is Demo?', response.user.isDemo);
        
        // Verifikasi sebelum navigate
        if (this.authService.isDemoMode()) {
          console.warn('⚠️ Logged in as DEMO user');
        } else {
          console.log('🔌 Logged in as REAL user');
        }
        
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        console.error('❌ Login error:', err);
        this.error = err.message || 'Login failed';
      }
    });
  }

  fillDemo(account: DemoAccount): void {
    this.email = account.email;
    this.password = 'password123';
    console.log('🎭 Demo account selected:', account.email);
  }
}