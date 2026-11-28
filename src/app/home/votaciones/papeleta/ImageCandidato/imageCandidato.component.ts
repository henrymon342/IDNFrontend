import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Inject, inject, Input, OnChanges, OnInit, Output } from "@angular/core";
import { ImagenService } from "../../../../core/services/imagen.service";

@Component({
  selector: 'image-candidato',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './imageCandidato.component.html',
  styleUrl: './imageCandidato.component.scss'
})

export class ImageCandidatoComponent implements OnChanges {

  @Input() id!: number;

  public imagePath: string = "";
  private readonly _imageService = inject(ImagenService);
  ngOnChanges(): void {
    console.log('ID recibido:', this.id);
    // Aquí realizas la petición HTTP
    this._imageService.getImage(this.id).subscribe(res =>{
      console.log(res)
      this.imagePath = res.data.imagePath;
    })
  }
}