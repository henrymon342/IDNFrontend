import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import {MatFormFieldModule} from '@angular/material/form-field';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDrawer } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { Candidato } from '../../../core/models/candidato';
import { VoletaService } from '../../../core/services/voleta.service';
import { LocalStorageService } from '../../../core/services/localstorage.service';
import { ExtradataService } from '../../../core/services/extradata.service';
import { VotacionService } from '../../../core/services/votacion.service';
import { VotanteService } from '../../../core/services/votante.service';
import { ToastService } from '../../../core/services/toast.service';
import { ImageCandidatoComponent } from './ImageCandidato/imageCandidato.component';


export interface GrupoVoleta {
  id: number;
  cargo: string;
  candidatosIds: string[];
  porCuantosVotar: number;
  candidatos: Candidato[];
  seleccionado?: Candidato;
}

@Component({
  selector: 'papeleta',
  standalone: true,
  imports: [CommonModule, RouterOutlet, MatFormFieldModule, FormsModule, ReactiveFormsModule,
    MatInputModule, MatButtonModule, MatIconModule, ImageCandidatoComponent ],
  templateUrl: './papeleta.component.html',
  styleUrl: './papeleta.component.scss'
})
export class PapeletaComponent implements OnInit {

  public grupos: GrupoVoleta[];
  private voter: any;
  public datavoter: any;
  // public maxSeleccion = 1;
  public extradata: any;


  private readonly _localStorageService = inject(LocalStorageService);
  private readonly _voletaService = inject(VoletaService);
  private readonly _votacionService = inject(VotacionService);
  private readonly _extradataService = inject(ExtradataService);
  private readonly _delegadoService = inject(VotanteService);
  readonly _toastService = inject(ToastService);
  constructor(private router: Router) {
  }

  ngOnInit(): void {
    this.getDatosVoleta();
    this.getExtradata();
    this.datavoter = this._localStorageService.getItem("voter")
    console.log(this.datavoter);
  }

  private getExtradata(){
    this._extradataService.getFirst().subscribe(res => {
      console.log(res);
      this.extradata = res.data;
    });
  }

  private getDatosVoleta(){
    this._voletaService.getWithIds().subscribe(res => {
      this.grupos = res.data as GrupoVoleta[];
      console.log(this.grupos);
      // this.dataSource.data = res.data as CandidatoDto[];
    });
  }

  seleccionar(grupo: GrupoVoleta, candidato: Candidato) {
    grupo.seleccionado = candidato;
  }

  public doVote(){
    this.voter = this._localStorageService.getItem("voter");
    let seleccionados: Candidato[] = [];
    console.log(this.grupos);
    this.grupos.forEach(grupo => {
      console.log(grupo.candidatos);
      grupo.candidatos.forEach(seleccionado => {
        if(seleccionado.selected == true){
          console.log(seleccionado);
          seleccionados.push(seleccionado)
        }
      });
    });

    console.log({seleccionados});
    seleccionados.forEach(seleccinado => {
      const data = {
        idCodigo: this.voter.idCodigo,
        idCandidato: seleccinado?.id,
        ministerio: this.extradata.ministerio,
        ronda: this.extradata.ronda
      }
      console.log(data)
    // "idCodigo": "12346",
    // "idCandidato": "1a3f01b0-1238-44e1-ad69-70e5861aefbc",
    // "ministerio": "JNI",
    // "ronda": "1"

        this._votacionService.create(data).subscribe(res => {
          console.log(res);
          this._localStorageService.removeItem("voter");  
        });

    });

    this.voter.habilitado = false;
    this.voter.yavoto = true;
    console.log(this.voter);

    // this._delegadoService.update(this.voter.id, this.voter).subscribe(res =>{
    //   console.log(res);
    // });

    this.router.navigate(['/home/votacion/enter-code']);
    this._toastService.success("Usted acaba de realizar su votación");

    // console.log("GRUPOS: ", this.grupos);
    // this.voter = this._localStorageService.getItem("voter");
    // console.log("voter: ", this.voter);
    // this.grupos.forEach(grupo => {
    //   console.log(grupo.seleccionado);
    //   const data = {
    //     idVotante: this.voter.id,
    //     idCandidato: grupo.seleccionado?.id,
    //     ministerio: this.voter.ministerio,
    //     ronda: this.ronda
    //   }
    //   this._votacionService.create(data).subscribe(res => {
    //     console.log(res);
    //   });
    // });

    // this.voter.habilitado = false;
    // console.log(this.voter);

    // this._delegadoService.update(this.voter.id, this.voter).subscribe(res =>{
    //   console.log(res);
    // });

    // this.router.navigate(['/home/votacion/enter-code']);
    // this._toastService.success("Usted acaba de realizar su votación");
  }

  toggleSelection(grupo: any, candidato: any, event: any) {
    // Inicializar contador
    if (!grupo.count) grupo.count = 0;

    // Si intenta marcar
    if (event.target.checked) {
      if (grupo.count < grupo.porCuantosVotar) {
        candidato.selected = true;
        grupo.count++;
      } else {
        event.target.checked = false; // ← REVERSA MARCADO
        alert("Solo puedes seleccionar " + grupo.porCuantosVotar);
      }
    }
    // Si desmarca
    else {
      candidato.selected = false;
      grupo.count--;
    }
  }
}
