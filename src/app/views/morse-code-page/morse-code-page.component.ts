import { ChangeDetectorRef, Component, ElementRef, HostListener, NgZone, OnDestroy, ViewChild } from '@angular/core';
import { MorseCodeInterpreterService } from '../../services/morse-code-interpreter.service';
import { Subscription } from 'rxjs';
import { MorseCodeLegendComponent } from './morse-code-legend/morse-code-legend.component';

@Component({
  selector: 'app-morse-code-interpreter',
  imports: [MorseCodeLegendComponent],
  templateUrl: './morse-code-page.component.html',
  styleUrl: './morse-code-page.component.scss'
})
export class MorseCodePageComponent implements OnDestroy {

  readonly minDotDuration: number = 50;
  readonly maxDotDuration: number = 300;
  sliderValue: string = '0.6';

  decodedMessage: string = '';

  characterSubscription!: Subscription;

  @ViewChild('beeper')
  beeper!: ElementRef;

  constructor(public readonly morseCodeService: MorseCodeInterpreterService,
              private readonly changeDetector: ChangeDetectorRef) {

    this.characterSubscription = this.morseCodeService.characterEmitted.subscribe(char => {
      this.decodedMessage += char;
      this.changeDetector.detectChanges();
    });
    this.speedSliderChanged(this.sliderValue);
  }

  startSignal() {
    this.morseCodeService.startSignal();

    this.beeper?.nativeElement?.play();
  }

  stopSignal() {
    this.morseCodeService.stopSignal();

    this.beeper?.nativeElement?.pause();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    if (event.repeat) {
      return;
    }

    if (this.isSignalKeypress(event)) {
      this.startSignal();
    } else if (this.isDeleteKeypress(event)) {
      this.deleteCharacter();
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent) {
    if (this.isSignalKeypress(event)) {
      this.stopSignal();
    }
  }

  /**
   * Sets the duration of morse code signals, which determines the speed of the morse code interpreter.
   * The slider used to set the value works as follows: the higher the slider value, the greater
   * the speed of the morse code interpreter and the *lower* the signal duration. The slider value
   * is inversely related to signal duration.
   * @param sliderValue a decimal value between 0 (if the slider is all the way on the left side)
   * and 1 (if the slider is all the way on the right side).
   */
  speedSliderChanged(sliderValue: string) {
    this.sliderValue = sliderValue;

    let durationRange = this.maxDotDuration - this.minDotDuration;
    let fractionOfRange = 1 - parseFloat(sliderValue);
    this.morseCodeService.dotDuration = this.minDotDuration + (durationRange * fractionOfRange);
  }

  displayDuration(durationMs: number): string {
    return `${(durationMs / 1000).toFixed(2)} seconds`;
  }

  ngOnDestroy() {
    this.characterSubscription.unsubscribe();
  }

  private isSignalKeypress(event: KeyboardEvent) {
    return event.key === 'Enter' || event.key === ' ' || /^[a-zA-Z]{1}$/.test(event.key);
  }

  private isDeleteKeypress(event: KeyboardEvent) {
    return event.key === 'Backspace' || event.key === 'Delete';
  }

  private deleteCharacter() {
    this.decodedMessage = this.decodedMessage.trim().slice(0, -1);
  }

}
