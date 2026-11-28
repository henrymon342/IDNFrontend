import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Inject, inject, Input, OnInit, Output } from "@angular/core";
import { MatFormFieldModule } from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import { MatIconModule } from "@angular/material/icon";
import { RouterLink } from "@angular/router";
import {MatSidenavModule} from '@angular/material/sidenav';
import { MatButtonModule } from "@angular/material/button";
import {MatRadioModule} from '@angular/material/radio';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import {MatSelectModule} from '@angular/material/select';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {NgxMatTimepickerModule} from 'ngx-mat-timepicker';
import {MatListModule} from '@angular/material/list';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import { NgxDropzoneModule } from 'ngx-dropzone';
import { ToastrService } from 'ngx-toastr';
import { MatTableModule} from '@angular/material/table';
import { MatDialog } from "@angular/material/dialog";
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import { CandidatoService } from "../../../../core/services/candidato.service";
import { ImagenService } from "../../../../core/services/imagen.service";

@Component({
  selector: 'candidato-form',
  standalone: true,
  imports: [CommonModule, MatFormFieldModule, MatInputModule, MatIconModule,
    RouterLink, MatSidenavModule, MatSidenavModule, MatButtonModule,
    ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule,
    MatSelectModule, MatRadioModule, MatDatepickerModule, NgxMatTimepickerModule,
    MatListModule, MatAutocompleteModule, NgxDropzoneModule, MatTableModule, MatSlideToggleModule,
    NgxDropzoneModule],
  templateUrl: './candidatoForm.component.html',
  styleUrl: './candidatoForm.component.scss'
})
export class CandidatoFormComponent {
  private _votanteId?: number;

  // @Input()
  // set votanteId(value: number | undefined) {
  //   this._votanteId = value;
  //   if (value !== undefined) {
  //     // this.loadPastor(value);
  //     this.title = "Modificar";
  //   }else{
  //     this.title = "Adicionar";
  //   }
  // }

  // get votanteId(): number | undefined {
  //   return this._votanteId;
  // }

  public title: string;
  public form!: FormGroup;
  readonly _candidatoService = inject(CandidatoService);
  readonly _imageService = inject(ImagenService);
  files: File[] = [];
  file: File;

  readonly dialog = inject(MatDialog);
  constructor(
    @Inject(MAT_BOTTOM_SHEET_DATA) public data: any,
    private bottomSheetRef: MatBottomSheetRef<CandidatoFormComponent>,
    private fb: FormBuilder,
    private _toastService:ToastrService
  ) {

    this.createForm();
    console.log('Datos recibidos:', data);
    if(data != undefined){
      this.title = "Modificar"
      this.setData();
    }
  }

  public onSelect(event: any) {
    this.files.push(...event.addedFiles);
    if(this.files.length > 1){ // checking if files array has more than one content
      this.replaceFileImage(); // replace file
      }
      this.file = this.files[0];

      var fileSize = this.file.size,
      mb = 1048576,
      final = fileSize / mb;

      if( Number(final) > 5  ) {
        console.log('THIS FILE IS SO WEIGHT');
        this.files.pop();
      }
      console.log('final', Number(final)<5);
      console.log(this.file);
  }

  private setData(){
    this.form.controls['nombre'].setValue(this.data.nombre);
    this.form.controls['congregacion'].setValue(this.data.congregacion);
    this.form.controls['ministerio'].setValue(this.data.ministerio);
    this.form.controls['cargo'].setValue(this.data.cargo);
    this.form.controls['habilitado'].setValue(this.data.habilitado);
  }

  private createForm(): void{
    this.form = this.fb.group({
      nombre: ['', [Validators.required]],
      congregacion: ['', [Validators.required]],
      ministerio: ['', [Validators.required]],
      cargo: ['', [Validators.required]],
      habilitado: [false, [Validators.required]]
    })
  }

  private replaceFileImage(){
    this.files.splice(0,1); // index =0 , remove_count = 1
  }

  async onSubmit() {
    console.log("entro");
    console.log(this.form.value);

    if(this.form.valid){
      console.log("entro valid");
      if(this.title == "Modificar"){
        this._candidatoService.update(this.data.id, this.form.value).subscribe(res => {
          console.log(res);
          this.cerrar(true);
        });
      }else{
        console.log("entro invalid");
        console.log('Formulario enviado:', this.form.value);
        this._candidatoService.create(this.form.value).subscribe(res => {
          console.log(res);
          const {id} =  res.data; 
          this.asociarImagenCandidato(id);
          this.cerrar(true);
        });
      }
    }else{
      this.form.markAllAsTouched();
    }
  }

  cerrar(operacion: boolean) {
    this.bottomSheetRef.dismiss({ resultado: operacion });
  }

  public onRemove(event:any): void {
    this.files.pop();
  }

  async asociarImagenCandidato( idCandidato: number ){
    let formData = new FormData();
    formData.append("image", this.file, this.file['name']);
    formData.append("idAsociado", idCandidato.toString() );
    console.log(this.file['name']);
    this._imageService.createImage(formData).subscribe({
      next: (res:any) => {
        console.log(res);
      },
      error: (err) =>{
        this._toastService.error(err);
      }
    });
  }

}
