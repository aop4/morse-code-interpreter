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

  ngOnDestroy() {
    this.characterSubscription.unsubscribe();
  }

  private isSignalKeypress(event: KeyboardEvent) {
    return event.key === 'Enter' || event.key === ' ';
  }

  private isDeleteKeypress(event: KeyboardEvent) {
    return event.key === 'Backspace' || event.key === 'Delete';
  }

  private deleteCharacter() {
    this.decodedMessage = this.decodedMessage.trim().slice(0, -1);
  }

}
