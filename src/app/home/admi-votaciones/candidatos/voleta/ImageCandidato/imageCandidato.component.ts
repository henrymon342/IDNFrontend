import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Inject, inject, Input, OnChanges, OnInit, Output } from "@angular/core";

@Component({
  selector: 'image-candidato',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './imageCandidato.component.html',
  styleUrl: './imageCandidato.component.scss'
})

export class ImageCandidatoComponent implements OnChanges {

  @Input() id!: number;

  ngOnChanges(): void {
    console.log('ID recibido:', this.id);
    // Aquí realizas la petición HTTP
  }
}