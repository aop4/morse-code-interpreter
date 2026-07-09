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
              private readonly changeDetector: ChangeDetectorRef,
              private readonly ngZone: NgZone) {

    this.characterSubscription = this.morseCodeService.characterEmitted.subscribe(char => {
      this.ngZone.run(() => {
        this.decodedMessage += char;
        this.changeDetector.detectChanges();
      });
    });
    
  }

  startSignal() {
    this.morseCodeService.startSignal();

    this.beeper.nativeElement.play();
  }

  stopSignal() {
    this.morseCodeService.stopSignal();

    this.beeper.nativeElement.pause();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    if (!event.repeat && this.isSignalKeypress(event)) {
      this.startSignal();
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

}
