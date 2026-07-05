import { ChangeDetectorRef, Component, HostListener, NgZone, OnDestroy } from '@angular/core';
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
  }

  stopSignal() {
    this.morseCodeService.stopSignal();
  }

  @HostListener('window:keypress', ['$event'])
  onKeyPress(event: KeyboardEvent) {
    if (!event.repeat && this.isSignalingKey(event.key)) {
      this.startSignal();
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent) {
    if (this.isSignalingKey(event.key)) {
      this.stopSignal();
    }
  }

  ngOnDestroy() {
    this.characterSubscription.unsubscribe();
  }

  private isSignalingKey(keyName: string) {
    return keyName === 'Enter' || keyName === ' ';
  }

}
