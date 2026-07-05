import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MorseCodeLegendComponent } from './morse-code-legend.component';

describe('MorseCodeLegendComponent', () => {
  let component: MorseCodeLegendComponent;
  let fixture: ComponentFixture<MorseCodeLegendComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MorseCodeLegendComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MorseCodeLegendComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
