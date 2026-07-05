import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MorseCodePageComponent } from './views/morse-code-page/morse-code-page.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MorseCodePageComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('morse-code-interpreter');
}
