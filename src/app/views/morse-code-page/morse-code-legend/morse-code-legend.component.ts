import { Component } from '@angular/core';
import { MorseCodeCharacter } from '../../../models/morse-code-character.model';
import { Constants } from '../../../util/constants';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-morse-code-legend',
  imports: [CommonModule],
  templateUrl: './morse-code-legend.component.html',
  styleUrl: './morse-code-legend.component.scss',
})
export class MorseCodeLegendComponent {
  readonly morseCodeLegend: MorseCodeCharacter[] = this.buildMorseCodeLegend();

  private buildMorseCodeLegend(): MorseCodeCharacter[] {
    let legend: MorseCodeCharacter[] = [];
    Constants.morseCodeToCharacterMap.forEach((char, code) => {
      legend.push({
        character: char,
        code: code.replaceAll('.', ' ▆ ').replaceAll('-', ' ▆▆▆ ')
      });
    });
    return legend;
  }
}
