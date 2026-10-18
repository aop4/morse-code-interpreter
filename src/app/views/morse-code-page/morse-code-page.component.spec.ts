import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MorseCodePageComponent } from './morse-code-page.component';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

describe('MorseCodeInterpreterComponent', () => {
  let component: MorseCodePageComponent;
  let fixture: ComponentFixture<MorseCodePageComponent>;
  let compiled: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MorseCodePageComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(MorseCodePageComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
    compiled = fixture.nativeElement as HTMLElement;

    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render title', () => {
    expect(compiled.querySelector('h1.morse-title')?.textContent).toContain('Morse Code Interpreter');
  });

  it('should leave morse code blank on startup', () => {
    expect(compiled.querySelector('.morse-code')?.textContent).toEqual('');
  });

  it('should leave decoded message blank on startup', () => {
    expect(compiled.querySelector('.decoded-msg')?.textContent).toEqual('');
  });

  it('should interpret click events', () => {
    let signalButton: DebugElement = fixture.debugElement.query(By.css('.signal-button'));
    signalButton.triggerEventHandler('pointerdown');
    vi.advanceTimersByTime(component.morseCodeService.dashDuration);
    signalButton.triggerEventHandler('pointerup');
    fixture.changeDetectorRef.detectChanges();

    expect(compiled.querySelector('.morse-code')?.textContent).toEqual('-');
  });

  it('should populate morse code as the user taps', () => {
    dot();
    dot();
    dot();
    fixture.changeDetectorRef.detectChanges();

    expect(compiled.querySelector('.morse-code')?.textContent).toEqual('...');
  });

  it('should erase morse code when the user pauses between letters', () => {
    dot();
    dot();
    dot();
    pauseBetweenLetters();
    fixture.changeDetectorRef.detectChanges();

    expect(compiled.querySelector('.morse-code')?.textContent).toEqual('');
  });

  it('should populate decoded message after a pause between letters', () => {
    dot();
    dot();
    dot();
    pauseBetweenLetters();
    dash();
    dash();
    dash();
    pauseBetweenLetters();
    dot();
    dot();
    dot();
    pauseBetweenLetters();
    fixture.changeDetectorRef.detectChanges();
    
    expect(compiled.querySelector('.decoded-msg')?.textContent).toEqual('SOS');
  });

  it('should populate decoded message with spaces after a pause between words', () => {
    dot(); dot(); dot();
    pauseBetweenLetters();
    dash(); dash(); dash();
    pauseBetweenLetters();
    dot(); dot(); dot();
    pauseBetweenWords();

    dot(); dot(); dot();
    pauseBetweenLetters();
    dash(); dash(); dash();
    pauseBetweenLetters();
    dot(); dot(); dot();
    pauseBetweenWords();

    fixture.changeDetectorRef.detectChanges();
    
    expect(compiled.querySelector('.decoded-msg')?.textContent).toEqual('SOS SOS ');
  });

  it('should delete a character when you press backspace', () => {
    dot(); dot(); dot();
    pauseBetweenLetters();
    dash(); dash(); dash();
    pauseBetweenLetters();
    dot(); dot(); dot();
    pauseBetweenLetters();
    fixture.changeDetectorRef.detectChanges();

    expect(compiled.querySelector('.decoded-msg')?.textContent).toEqual('SOS');

    component.onKeyPress({
      repeat: false,
      key: 'Backspace'
    } as KeyboardEvent);
    fixture.changeDetectorRef.detectChanges();
    
    expect(compiled.querySelector('.decoded-msg')?.textContent).toEqual('SO');
  });

  it('should delete a character when you press delete', () => {
    dot(); dot(); dot();
    pauseBetweenLetters();
    dash(); dash(); dash();
    pauseBetweenLetters();
    dot(); dot(); dot();
    pauseBetweenLetters();
    fixture.changeDetectorRef.detectChanges();

    expect(compiled.querySelector('.decoded-msg')?.textContent).toEqual('SOS');

    component.onKeyPress({
      repeat: false,
      key: 'Delete'
    } as KeyboardEvent);
    fixture.changeDetectorRef.detectChanges();
    
    expect(compiled.querySelector('.decoded-msg')?.textContent).toEqual('SO');
  });

  it('should ignore a repeat keypress event', () => {
    component.onKeyPress({
      repeat: true,
      key: ' '
    } as KeyboardEvent);
    vi.advanceTimersByTime(component.morseCodeService.dashDuration);
    component.onKeyUp({
      key: ' '
    } as KeyboardEvent);
    fixture.changeDetectorRef.detectChanges();

    expect(compiled.querySelector('.morse-code')?.textContent).toEqual('');

    pauseBetweenWords();
    fixture.changeDetectorRef.detectChanges();

    expect(compiled.querySelector('.decoded-msg')?.textContent).toEqual('');
  });

  it('should use fastest interpreter speed when the speed slider is at its max', () => {
    component.speedSliderChanged('1');
    expect(component.morseCodeService.dotDuration).toEqual(component.minDotDuration);
  });

  it('should use slowest interpreter speed when the speed slider is at its min', () => {
    component.speedSliderChanged('0');
    expect(component.morseCodeService.dotDuration).toEqual(component.maxDotDuration);
  });

  it('should set fractional interpreter speeds', () => {
    expect(component.minDotDuration).toEqual(50);
    expect(component.maxDotDuration).toEqual(300);
    component.speedSliderChanged('0.5');

    expect(component.morseCodeService.dotDuration).toEqual(175); // halfway between min and max
  });

  it('should display interpreter speeds', () => {
    component.morseCodeService.dotDuration = 100;
    fixture.changeDetectorRef.detectChanges();
    
    expect(compiled.querySelector('#dot-duration')?.textContent).toEqual('Dot duration: 0.10 seconds');
    expect(compiled.querySelector('#dash-duration')?.textContent).toEqual('Dash duration: 0.30 seconds');
    expect(compiled.querySelector('#letter-duration')?.textContent).toEqual('Pause between letters: 0.30 seconds');
    expect(compiled.querySelector('#word-duration')?.textContent).toEqual('Pause between words: 0.70 seconds');
  });

  /**
   * Simulates sending a 'dot' signal.
   */
  function dot() {
    sendSignalWithDuration(component.morseCodeService.dotDuration);
  }

  /**
   * Simulates sending a 'dash' signal.
   */
  function dash() {
    sendSignalWithDuration(component.morseCodeService.dashDuration);
  }
  
  function sendSignalWithDuration(duration: number) {
    component.onKeyPress({
      repeat: false,
      key: ' '
    } as KeyboardEvent);

    vi.advanceTimersByTime(duration);

    component.onKeyUp({
      key: ' '
    } as KeyboardEvent);
  }

  function pauseBetweenLetters() {
    vi.advanceTimersByTime(component.morseCodeService.pauseBetweenLetters);
  }

  function pauseBetweenWords() {
    vi.advanceTimersByTime(component.morseCodeService.pauseBetweenWords);
  }
  
});
