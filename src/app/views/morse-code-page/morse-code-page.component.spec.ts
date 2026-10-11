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

  it('should render title', async () => {
    expect(compiled.querySelector('h1.morse-title')?.textContent).toContain('Morse Code Interpreter');
  });

  it('should leave morse code blank on startup', async () => {
    expect(compiled.querySelector('.morse-code')?.textContent).toEqual('');
  });

  it('should leave decoded message blank on startup', async () => {
    expect(compiled.querySelector('.decoded-msg')?.textContent).toEqual('');
  });

  it('should interpret click events', async () => {
    let signalButton: DebugElement = fixture.debugElement.query(By.css('.signal-button'));
    signalButton.triggerEventHandler('pointerdown');
    vi.advanceTimersByTime(component.morseCodeService.dashDuration);
    signalButton.triggerEventHandler('pointerup');
    fixture.changeDetectorRef.detectChanges();

    expect(compiled.querySelector('.morse-code')?.textContent).toEqual('-');
  });

  it('should populate morse code as the user taps', async () => {
    dot();
    dot();
    dot();
    fixture.changeDetectorRef.detectChanges();

    expect(compiled.querySelector('.morse-code')?.textContent).toEqual('...');
  });

  it('should erase morse code when the user pauses between letters', async () => {
    dot();
    dot();
    dot();
    pauseBetweenLetters();
    fixture.changeDetectorRef.detectChanges();

    expect(compiled.querySelector('.morse-code')?.textContent).toEqual('');
  });

  it('should populate decoded message after a pause between letters', async () => {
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

  it('should populate decoded message with spaces after a pause between words', async () => {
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

  it('should delete a character when you press backspace', async () => {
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

  it('should delete a character when you press delete', async () => {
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

  it('should ignore a repeat keypress event', async () => {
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
