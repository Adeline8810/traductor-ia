import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';
import { Observable } from 'rxjs';
import { apiUrl } from './api-endpoint';

export interface TranslationResult {
  sourceText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export interface VideoDubbingStatus {
  jobId: string;
  status: 'queued' | 'preparing' | 'processing' | 'completed' | 'failed';
  progress: number;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly apiUrl = apiUrl('/api/translate');
  private readonly videoApiUrl = apiUrl('/api/video-dubbing');

  translate(text: string, sourceLanguage: string, targetLanguage: string): Observable<TranslationResult> {
    return this.http.post<TranslationResult>(this.apiUrl,
      { text, sourceLanguage, targetLanguage }, { headers: this.headers() });
  }

  translateAudio(file: File, sourceLanguage: string, targetLanguage: string): Observable<TranslationResult> {
    const form = new FormData();
    form.append('audio', file, file.name);
    form.append('sourceLanguage', sourceLanguage);
    form.append('targetLanguage', targetLanguage);
    return this.http.post<TranslationResult>(`${this.apiUrl}/audio`, form, { headers: this.headers() });
  }

  synthesizeVoice(text: string, targetLanguage: string): Observable<Blob> {
    return this.http.post(apiUrl('/api/voice/synthesize'),
      { text, targetLanguage }, { headers: this.headers(), responseType: 'blob' });
  }

  createVideoDub(file: File, sourceLanguage: string, targetLanguage: string, durationSeconds: number): Observable<VideoDubbingStatus> {
    const form = new FormData();
    form.append('video', file, file.name);
    form.append('sourceLanguage', sourceLanguage === 'auto' ? '' : sourceLanguage);
    form.append('targetLanguage', targetLanguage);
    form.append('durationSeconds', String(durationSeconds));
    form.append('confirmedCost', 'true');
    return this.http.post<VideoDubbingStatus>(this.videoApiUrl, form, { headers: this.headers() });
  }

  videoDubStatus(jobId: string): Observable<VideoDubbingStatus> {
    return this.http.get<VideoDubbingStatus>(`${this.videoApiUrl}/${encodeURIComponent(jobId)}`, { headers: this.headers() });
  }

  downloadDubbedAudio(jobId: string): Observable<Blob> {
    return this.http.get(`${this.videoApiUrl}/${encodeURIComponent(jobId)}/audio`, { headers: this.headers(), responseType: 'blob' });
  }

  downloadDubbedVideo(jobId: string): Observable<Blob> {
    return this.http.get(`${this.videoApiUrl}/${encodeURIComponent(jobId)}/video`, { headers: this.headers(), responseType: 'blob' });
  }

  private headers(): HttpHeaders {
    const token = this.auth.getToken();
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }
}
