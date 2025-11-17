import {Component, HostListener} from '@angular/core';

@Component({
  selector: 'ui',
  imports: [],
  templateUrl: './ui.component.html',
  styleUrl: './ui.component.css'
})

export class UiComponent {

  @HostListener('window:keydown', ['$event'])
  keypressed(event: KeyboardEvent) {
    let element = document.querySelector(`#key-${event.key.replace(" ", "space")}`);
    element?.classList.add("active")
  }

  @HostListener('window:keyup', ['$event'])
  keyreleased(event: KeyboardEvent) {
    let element = document.querySelector(`#key-${event.key.replace(" ", "space")}`);
      element?.classList.remove("active")
  }
}
