import { Injectable } from '@angular/core';
import { Constants } from '../util/constants';
import moment from 'moment';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MorseCodeInterpreterService {

  private readonly characterEmitter = new Subject<string>();
  /**
   * Emits decoded characters and digits that have been entered into the service as morse code.
   * If an invalid character is entered, emits the empty string. Emits a space between words.
   */
  readonly characterEmitted: Observable<string> = this.characterEmitter.asObservable();

  /**
   * The maximum duration of a 'dot' signal in milliseconds. Modifiable.
   */
  dotDuration: number = Constants.DEFAULT_DOT_DURATION_MS;

  private _currentLetterInMorse: string = '';
  
  private signalStartTime: number | undefined;
  private endOfLetterTimeoutId!: number;
  private endOfWordTimeoutId!: number;

  /**
   * The minimum duration of a 'dash' signal in milliseconds.
   */
  get dashDuration(): number {
    return this.dotDuration * 3;
  }

  /**
   * The minimum duration of a pause between letters in milliseconds.
   */
  get pauseBetweenLetters(): number {
    return this.dotDuration * 3;
  }

  /**
   * The minimum duration of a pause between words in milliseconds.
   */
  get pauseBetweenWords(): number {
    return this.dotDuration * 7;
  }

  get currentLetterInMorse(): string {
    return this._currentLetterInMorse;
  }

  startSignal() {
    this.signalStartTime = moment.now();
    this.clearTimeouts();
  }

  stopSignal() {
    if (!this.hasSignalStarted()) {
      return;
    }

    this.interpretSignal();
    this.setLetterAndWordTimeouts();
    this.clearSignalStartTime();
  }

  private clearTimeouts() {
    clearTimeout(this.endOfLetterTimeoutId);
    clearTimeout(this.endOfWordTimeoutId);
  }

  private hasSignalStarted(): boolean {
    return !!this.signalStartTime;
  }

  private interpretSignal() {
    if (this.isDashSignal()) {
      this._currentLetterInMorse += '-';
    } else {
      this._currentLetterInMorse += '.';
    }
  }

  private setLetterAndWordTimeouts() {
    this.endOfLetterTimeoutId = window.setTimeout(() => this.onPauseBetweenLetters(), this.pauseBetweenLetters);
    this.endOfWordTimeoutId = window.setTimeout(() => this.onPauseBetweenWords(), this.pauseBetweenWords);
  }

  private clearSignalStartTime() {
    this.signalStartTime = undefined;
  }

  private isDashSignal(): boolean {
    if (!this.signalStartTime) {
      return false;
    } else {
      let signalDuration = moment.now() - this.signalStartTime;
      return signalDuration >= this.dashDuration;
    }
  }

  private onPauseBetweenLetters() {
    let nextLetter = Constants.morseCodeToCharacterMap.get(this._currentLetterInMorse) || '';

    this.characterEmitter.next(nextLetter);
    
    this._currentLetterInMorse = '';
  }

  private onPauseBetweenWords() {
    this.characterEmitter.next(' ');
  }
  
}
