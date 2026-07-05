import { TestBed } from '@angular/core/testing';

import { MorseCodeInterpreterService } from './morse-code-interpreter.service';
import { Constants } from '../util/constants';

describe('MorseCodeInterpreterService', () => {

  let service: MorseCodeInterpreterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MorseCodeInterpreterService);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have expected default value for dotDuration', () => {
    expect(service.dotDuration).toEqual(Constants.DEFAULT_DOT_DURATION_MS);
  });

  it('should have dash duration 3 times longer than dot duration', () => {
    expect(service.dashDuration).toEqual(service.dotDuration * 3);
    service.dotDuration += 1;
    expect(service.dashDuration).toEqual(service.dotDuration * 3);
  });

  it('should have letter pause duration 3 times longer than dot duration', () => {
    expect(service.pauseBetweenLetters).toEqual(service.dotDuration * 3);
    service.dotDuration += 1;
    expect(service.pauseBetweenLetters).toEqual(service.dotDuration * 3);
  });

  it('should have word pause duration 7 times longer than dot duration', () => {
    expect(service.pauseBetweenWords).toEqual(service.dotDuration * 7);
    service.dotDuration += 1;
    expect(service.pauseBetweenWords).toEqual(service.dotDuration * 7);
  });

  it('should add a DOT when 1 dot duration has elapsed', () => {
    sendSignalWithDuration(service.dotDuration);

    expect(service.currentLetterInMorse).toEqual('.');
  });

  it('should add a DOT when 2 dot durations have elapsed', () => {
    sendSignalWithDuration(service.dotDuration * 2);

    expect(service.currentLetterInMorse).toEqual('.');
  });

  it('should add a DOT when less than 1 dot duration has elapsed', () => {
    sendSignalWithDuration(service.dotDuration * 0.5);

    expect(service.currentLetterInMorse).toEqual('.');
  });

  it('should add a DASH when 3 dot durations have elapsed', () => {
    sendSignalWithDuration(service.dotDuration * 3);

    expect(service.currentLetterInMorse).toEqual('-');
  });

  it('should add a DASH when many dot durations have elapsed', () => {
    sendSignalWithDuration(service.dotDuration * 99);

    expect(service.currentLetterInMorse).toEqual('-');
  });

  it('should append signals together', () => {
    dot(); dash(); dot(); dash();
    expect(service.currentLetterInMorse).toEqual('.-.-');
  });

  it('should emit a letter after the minimum pause between letters', () => {
    let emittedCharacters: string[] = [];
    service.characterEmitted.subscribe(char => emittedCharacters.push(char));

    dot();
    vi.advanceTimersByTime(service.pauseBetweenLetters);
    
    expect(emittedCharacters).toEqual(['E']);
    expect(service.currentLetterInMorse).toEqual('');
  });

  it('should not emit a letter before the minimum pause between letters', () => {
    let emittedCharacters: string[] = [];
    service.characterEmitted.subscribe(char => emittedCharacters.push(char));

    dot();
    vi.advanceTimersByTime(service.pauseBetweenLetters - 1);
    
    expect(emittedCharacters).toEqual([]);
    expect(service.currentLetterInMorse).toEqual('.');
  });

  it('should emit the empty string when a letter is not valid morse code', () => {
    let emittedCharacters: string[] = [];
    service.characterEmitted.subscribe(char => emittedCharacters.push(char));

    dash(); dash(); dash(); dash();
    vi.advanceTimersByTime(service.pauseBetweenLetters);
    
    expect(emittedCharacters).toEqual(['']);
    expect(service.currentLetterInMorse).toEqual('');
  });

  it('should not emit a letter more than once', () => {
    let emittedCharacters: string[] = [];
    service.characterEmitted.subscribe(char => emittedCharacters.push(char));

    dot();
    vi.advanceTimersByTime(service.pauseBetweenLetters * 2);
    
    expect(emittedCharacters).toEqual(['E']);
    expect(service.currentLetterInMorse).toEqual('');
  });

  it('should emit a space after the minimum pause between words', () => {
    let emittedCharacters: string[] = [];
    service.characterEmitted.subscribe(char => emittedCharacters.push(char));

    dot();
    vi.advanceTimersByTime(service.pauseBetweenWords);
    
    expect(emittedCharacters).toEqual(['E', ' ']);
    expect(service.currentLetterInMorse).toEqual('');
  });

  it('should not emit a space before the minimum pause between words', () => {
    let emittedCharacters: string[] = [];
    service.characterEmitted.subscribe(char => emittedCharacters.push(char));

    dot();
    vi.advanceTimersByTime(service.pauseBetweenWords - 1);
    
    expect(emittedCharacters).toEqual(['E']);
    expect(service.currentLetterInMorse).toEqual('');
  });

  it('should not emit a space more than once in a row', () => {
    let emittedCharacters: string[] = [];
    service.characterEmitted.subscribe(char => emittedCharacters.push(char));

    dot();
    vi.advanceTimersByTime(service.pauseBetweenWords * 3);
    
    expect(emittedCharacters).toEqual(['E', ' ']);
    expect(service.currentLetterInMorse).toEqual('');
  });

  it('should be able to interpret a sequence of words', () => {
    let emittedCharacters: string[] = [];
    service.characterEmitted.subscribe(char => emittedCharacters.push(char));

    // Enter the word "I"
    dot(); dot();
    vi.advanceTimersByTime(service.pauseBetweenWords);

    // Enter the word "AM"
    dot(); dash();
    vi.advanceTimersByTime(service.pauseBetweenLetters);
    dash(); dash();
    vi.advanceTimersByTime(service.pauseBetweenWords);

    // Enter the word "AP"
    dot(); dash();
    vi.advanceTimersByTime(service.pauseBetweenLetters);
    dot(); dash(); dash(); dot();
    vi.advanceTimersByTime(service.pauseBetweenWords);
    
    expect(emittedCharacters.join('')).toEqual('I AM AP ');
  });

  it('should not update its state when a signal is stopped without being started', () => {
    service.stopSignal();
    expect(service.currentLetterInMorse).toEqual('');
  });

  it('should not interpret a signal twice when it is stopped twice', () => {
    service.startSignal();
    vi.advanceTimersByTime(service.dotDuration);
    service.stopSignal();
    service.stopSignal();

    expect(service.currentLetterInMorse).toEqual('.');
  });

  /**
   * Simulates sending a 'dot' signal.
   */
  function dot() {
    sendSignalWithDuration(service.dotDuration);
  }

  /**
   * Simulates sending a 'dash' signal.
   */
  function dash() {
    sendSignalWithDuration(service.dashDuration);
  }
  
  function sendSignalWithDuration(duration: number) {
    service.startSignal();
    vi.advanceTimersByTime(duration);
    service.stopSignal();
  }

});
