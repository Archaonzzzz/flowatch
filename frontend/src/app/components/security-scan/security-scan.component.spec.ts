import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SecurityScanComponent } from './security-scan.component';

describe('SecurityScanComponent', () => {
  let component: SecurityScanComponent;
  let fixture: ComponentFixture<SecurityScanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SecurityScanComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SecurityScanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
