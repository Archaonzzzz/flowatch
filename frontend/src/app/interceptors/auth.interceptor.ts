import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptorFn: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  
  console.log('🌐 Interceptor:', req.method, req.url);

  if (!authService.isLoggedIn()) {
    console.log('🌐 Not logged in, skipping auth headers');
    return next(req);
  }

  const user = authService.currentUser();
  const token = authService.token();
  
  if (!user || !token) {
    console.log('🌐 No user/token, skipping auth headers');
    return next(req);
  }

  // Clone request dengan auth header
  let headers = req.headers.set('Authorization', `Bearer ${token}`);

  // 🔥 PENTING: Tambah X-Demo-Mode header jika mode demo
  const isDemo = authService.isDemoMode();
  console.log('🌐 isDemoMode():', isDemo, '| user:', user.email);

  if (isDemo) {
    headers = headers
      .set('X-Demo-Mode', 'true')
      .set('X-Demo-User-Id', user.id)
      .set('X-Demo-User-Email', user.email);
    
    console.log('🎭 DEMO HEADERS ADDED');
  } else {
    // 🔥 PENTING: Pastikan header demo TIDAK ada untuk real user
    headers = headers.delete('X-Demo-Mode');
    console.log('🔌 REAL MODE: No demo headers');
  }

  const authReq = req.clone({ headers });
  console.log('🌐 Final headers:', authReq.headers.keys());
  
  return next(authReq);
};