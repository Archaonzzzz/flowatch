import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PipelineStatusComponent } from './pipeline-status.component';

describe('PipelineStatusComponent', () => {
  let component: PipelineStatusComponent;
  let fixture: ComponentFixture<PipelineStatusComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PipelineStatusComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PipelineStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
