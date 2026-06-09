import { Component, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { IonModal } from '@ionic/angular';
import { NasaService } from './nasa.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {

  @ViewChild('vrModal') vrModal!: IonModal;

  apodList: any[] = [];
  selectedApod: any = null;
  showVrContent: boolean = false;
  isLoading: boolean = false;
  isLoadingDetail: boolean = false;
  isTranslating: boolean = false;
  errorMessage: string = '';
  explanationText: string = '';

  constructor(
    private nasaService: NasaService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadApodList();
  }

  loadApodList(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.nasaService.getApodList(10).subscribe({
      next: (data: any[]) => {
        this.apodList = data.filter(item => item.media_type === 'image');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error al cargar listado APOD:', err);
        this.errorMessage = 'No se pudo cargar el listado. Intenta de nuevo.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  async onItemClick(item: any): Promise<void> {
    if (this.isLoadingDetail) return;
    this.selectedApod = { ...item };
    this.explanationText = '';
    this.showVrContent = true;
    this.isTranslating = true;
    this.cdr.detectChanges();
    await this.vrModal.present();
    this.nasaService.translateToSpanish(item.explanation)
      .then((traduccion: string) => {
        this.explanationText = traduccion;
        this.isTranslating = false;
        this.cdr.detectChanges();
      })
      .catch(() => {
        this.explanationText = item.explanation;
        this.isTranslating = false;
        this.cdr.detectChanges();
      });
  }

  onModalWillDismiss(): void {
    this.showVrContent = false;
    this.cdr.detectChanges();
  }

  onModalDidDismiss(): void {
    this.selectedApod = null;
    this.explanationText = '';
    this.cdr.detectChanges();
  }

  closeModal(): void {
    this.vrModal.dismiss();
  }

  getProxiedUrl(url: string): string {
    if (!url) return '';
    return `https://images.weserv.nl/?url=${encodeURIComponent(url)}`;
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  }

  translateMediaType(type: string): string {
    const map: any = { image: 'Imagen', video: 'Video' };
    return map[type] || type;
  }

  getTitleColor(title: string): string {
    if (!title) return '#1a1a2e';
    let hash = 0;
    for (let i = 0; i < title.length; i++) {
      hash = title.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash) % 360;
    return `hsl(${h}, 60%, 20%)`;
  }
}
