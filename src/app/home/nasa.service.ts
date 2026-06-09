import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class NasaService {

  private readonly API_KEY = 'aVOHdeijSHAnc0obitEDehO6PKToUQq6i1vEKkGD';
  private readonly BASE_URL = 'https://api.nasa.gov/planetary/apod';
  private cache: any[] | null = null;

  constructor(private http: HttpClient) {}

  getApodList(count: number = 10): Observable<any[]> {
    if (this.cache && this.cache.length > 0) {
      return of(this.cache);
    }
    const url = `${this.BASE_URL}?api_key=${this.API_KEY}&count=${count}`;
    return this.http.get<any[]>(url).pipe(
      tap(data => this.cache = data)
    );
  }

  getApodByDate(date: string): Observable<any> {
    if (this.cache) {
      const found = this.cache.find(item => item.date === date);
      if (found) return of(found);
    }
    const url = `${this.BASE_URL}?api_key=${this.API_KEY}&date=${date}`;
    return this.http.get<any>(url);
  }

  async translateToSpanish(text: string): Promise<string> {
    if (!text) return '';
    try {
      const fragmentos = text.match(/[^.!?]{1,400}[.!?]*/g) || [text];
      const resultados: string[] = [];
      for (const fragmento of fragmentos) {
        const encoded = encodeURIComponent(fragmento.trim());
        const url = `https://api.mymemory.translated.net/get?q=${encoded}&langpair=en|es`;
        const response = await fetch(url);
        const data = await response.json();
        if (data?.responseData?.translatedText) {
          resultados.push(data.responseData.translatedText);
        } else {
          resultados.push(fragmento);
        }
        await new Promise(r => setTimeout(r, 200));
      }
      return resultados.join(' ');
    } catch (error) {
      console.error('Error al traducir:', error);
      return text;
    }
  }
}
