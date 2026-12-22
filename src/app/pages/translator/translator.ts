import { ChangeDetectorRef, Component, ElementRef, EventEmitter, OnDestroy, OnInit, Output, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslationService, TranslationResult } from '../../services/translation.service';
import { AuthService } from '../../services/auth.service';
import { I18nService } from '../../services/i18n.service';
import { firstValueFrom } from 'rxjs';

interface SpeechRecognitionAlternative { transcript: string; }
interface SpeechRecognitionResultLike extends ArrayLike<SpeechRecognitionAlternative> { isFinal?: boolean; }
interface SpeechRecognitionEventLike { results: ArrayLike<SpeechRecognitionResultLike>; }
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  processLocally?: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionLike;
  available?(options: { langs: string[]; processLocally: boolean }): Promise<string>;
  install?(options: { langs: string[] }): Promise<boolean>;
}
interface SpeechWindow extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
  Translator?: {
    create(options: { sourceLanguage: string; targetLanguage: string }): Promise<{ translate(text: string): Promise<string> }>;
  };
  LanguageDetector?: {
    create(): Promise<{ detect(text: string): Promise<Array<{ detectedLanguage: string; confidence: number }>> }>;
  };
}

@Component({
  selector: 'app-translator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './translator.html',
  styleUrl: './translator.scss',
})
export class Translator implements OnInit, OnDestroy {
  @Output() logout = new EventEmitter<void>();
  @Output() sessionExpired = new EventEmitter<string>();
  private readonly translations = inject(TranslationService);
  private readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private recognition?: SpeechRecognitionLike;
  @ViewChild('cameraPreview') private cameraPreview?: ElementRef<HTMLVideoElement>;
  @ViewChild('sourceVideo') private sourceVideo?: ElementRef<HTMLVideoElement>;
  private cameraStream?: MediaStream;
  private recorder?: MediaRecorder;
  private recordedChunks: BlobPart[] = [];
  private recordingTimer?: ReturnType<typeof setTimeout>;
  private countdownTimer?: ReturnType<typeof setInterval>;
  private recordingRemainingMs = 10_000;
  private recordingSegmentStartedAt = 0;
  videoBusy = false;
  cameraReady = false;
  cameraBusy = false;
  cameraStatus = 'Pulsa Activar cámara para preparar la vista previa.';
  videoElapsedSeconds = 0;
  private videoStartedAt = 0;
  private videoClock?: ReturnType<typeof setInterval>;
  private lastVideoBackendChangeAt = 0;
  private lastVideoBackendSignature = '';
  private sourceVideoObject?: HTMLVideoElement;
  private videoObjectUrl?: string;
  readonly languages = [
    { code: 'auto', name: 'Detectar idioma' }, { code: 'es', name: 'Español' },
    { code: 'en', name: 'Inglés' }, { code: 'fr', name: 'Francés' },
    { code: 'de', name: 'Alemán' }, { code: 'it', name: 'Italiano' },
    { code: 'pt', name: 'Portugués' }, { code: 'ja', name: 'Japonés' },
    { code: 'zh', name: 'Chino' }, { code: 'ar', name: 'Árabe' },
    { code: 'fa', name: 'Persa' }, { code: 'uk', name: 'Ucraniano' },
  ];

  sourceLanguage = 'auto';
  targetLanguage = 'en';
  sourceText = '';
  result?: TranslationResult;
  error = '';
  loading = false;
  listening = false;
  selectedFile?: File;
  selectedVideo?: File;
  videoDurationSeconds = 0;
  recordingVideo = false;
  recordingPaused = false;
  recordingSecondsLeft = 10;
  videoError = '';
  videoJob?: { jobId: string; status: string; progress: number; message: string };
  dubbedVideoUrl?: string;
  videoRecoveryId = '';
  readonly userName = this.auth.getUser()?.nombre?.trim()
    || this.auth.getUser()?.email?.split('@')[0]
    || 'usuario';

  ngOnInit(): void {
    this.videoRecoveryId = localStorage.getItem('linguaflow_last_video_job') ?? '';
    if (this.videoRecoveryId) void this.recoverExistingVideo(false);
  }

  translateText(): void {
    const text = this.sourceText.trim();
    if (!text || this.loading) return;
    this.error = '';
    this.result = undefined;
    this.loading = true;
    this.translations.translate(text, this.sourceLanguage, this.targetLanguage).subscribe({
      next: (result) => { this.result = result; this.loading = false; },
      error: async (err) => {
        // Text translation has a free MyMemory fallback so a temporarily unavailable
        // backend or an expired login does not leave the main Translate button useless.
        try {
          const translatedText = await this.translateFreeText(text, this.sourceLanguage, this.targetLanguage);
          this.result = { sourceText: text, translatedText, sourceLanguage: this.sourceLanguage, targetLanguage: this.targetLanguage };
          this.error = '';
        } catch (fallbackError) {
          this.error = fallbackError instanceof Error ? fallbackError.message : this.errorMessage(err);
        } finally {
          this.loading = false;
        }
      },
    });
  }

  startVoice(): void {
    if (this.listening) { this.recognition?.stop(); return; }
    const win = window as SpeechWindow;
    const SpeechRecognition = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      this.error = 'El dictado por voz no está disponible en este navegador. Prueba Chrome o sube un audio.';
      return;
    }
    const recognition = new SpeechRecognition();
    this.recognition = recognition;
    recognition.lang = this.sourceLanguage === 'auto' ? 'es-ES' : this.locale(this.sourceLanguage);
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const last = event.results[event.results.length - 1];
      if (last?.[0]?.transcript) this.sourceText = `${this.sourceText} ${last[0].transcript}`.trim();
    };
    recognition.onerror = (event) => {
      this.error = event.error === 'not-allowed'
        ? 'Permite el acceso al micrófono en el navegador para usar el dictado.'
        : 'No se pudo capturar la voz. Inténtalo otra vez.';
    };
    recognition.onend = () => {
      this.listening = false;
      if (this.sourceText.trim()) this.translateText();
    };
    this.error = '';
    try { recognition.start(); this.listening = true; }
    catch { this.error = 'No se pudo iniciar el micrófono. Inténtalo otra vez.'; }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.error = '';
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    const supportedExtensions = new Set(['wav', 'mp3', 'flac', 'ogg', 'opus', 'webm']);
    if ((extension && !supportedExtensions.has(extension))
        || (!extension && !file.type.toLowerCase().startsWith('audio/'))) {
      this.error = 'Formato no compatible con la transcripción. Usa WAV, MP3, FLAC, OGG, OPUS o WebM.';
      input.value = '';
      return;
    }
    if (file.size > 9 * 1024 * 1024) {
      this.error = 'El audio no puede superar 9 MB para la transcripción síncrona.';
      input.value = '';
      return;
    }
    this.selectedFile = file;
    this.result = undefined;
  }

  translateFile(): void {
    if (!this.selectedFile || this.loading) return;
    this.error = '';
    this.loading = true;
    this.sendAudioTranslation(this.selectedFile, true);
  }

  private sendAudioTranslation(file: File, mayRefreshSession: boolean): void {
    this.translations.translateAudio(file, this.sourceLanguage, this.targetLanguage).subscribe({
      next: (result) => {
        this.result = result;
        this.sourceText = result.sourceText;
        this.loading = false;
      },
      error: (err) => {
        if (err?.status === 401 && mayRefreshSession) {
          console.warn('[LinguaFlow auth] Audio endpoint devolvió 401; comprobando y renovando la sesión antes de volver a intentarlo.');
          this.auth.validateSession().subscribe({
            next: (session) => {
              if (session.token) this.auth.replaceToken(session.token);
              this.sendAudioTranslation(file, false);
            },
            error: (sessionError) => {
              const backendMessage = typeof sessionError?.error?.message === 'string'
                ? sessionError.error.message
                : undefined;
              console.error('[LinguaFlow auth] El backend rechazó también la sesión al renovar el token.', {
                status: sessionError?.status,
                message: backendMessage ?? sessionError?.message,
                url: sessionError?.url,
              });
              this.loading = false;
              this.sessionExpired.emit(sessionError?.status === 401
                ? backendMessage ?? 'El backend rechazó el token al comprobar la sesión. Inicia sesión de nuevo.'
                : 'No se pudo comprobar la sesión con el backend. Se cerró la sesión local; revisa que Spring Boot esté activo.');
            },
          });
          return;
        }
        this.loading = false;
        if (err?.status === 401) {
          const backendMessage = typeof err?.error?.message === 'string' ? err.error.message : '';
          console.error('[LinguaFlow audio] El backend aceptó la sesión, pero rechazó la petición de audio.', {
            status: err.status,
            url: err.url,
            message: backendMessage || err.message,
          });
          this.error = backendMessage || 'El backend rechazó la petición de audio (HTTP 401), pero la sesión sigue válida.';
        } else this.error = this.errorMessage(err);
      },
    });
  }

  swapLanguages(): void {
    if (this.sourceLanguage === 'auto') return;
    [this.sourceLanguage, this.targetLanguage] = [this.targetLanguage, this.sourceLanguage];
    this.sourceText = this.result?.translatedText ?? this.sourceText;
    this.result = undefined;
  }

  clear(): void { this.sourceText = ''; this.result = undefined; this.error = ''; this.selectedFile = undefined; }

  async prepareCamera(): Promise<void> {
    this.videoError = '';
    if (this.cameraReady || this.cameraBusy) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      this.videoError = 'Este navegador no permite grabar vídeo. Puedes subir un archivo de vídeo.';
      return;
    }
    this.cameraBusy = true;
    this.cameraStatus = 'Solicitando permiso para cámara y micrófono…';
    try {
      console.info('[LinguaFlow video] Solicitando cámara y micrófono');
      this.cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: true,
      });
      const preview = this.cameraPreview?.nativeElement;
      if (!preview) throw new Error('No se encontró el reproductor de cámara en la página.');
      preview.muted = true;
      preview.playsInline = true;
      preview.srcObject = this.cameraStream;
      // Reveal the video element before play() so the browser paints the first frame on the first attempt.
      preview.style.display = 'block';
      await preview.play();
      this.cameraReady = true;
      this.cameraStatus = 'Vista previa lista. Pulsa Grabar cuando estés preparado.';
      console.info('[LinguaFlow video] Vista previa de cámara activa', { width: preview.videoWidth, height: preview.videoHeight });
    } catch (error) {
      const errorName = (error as { name?: string })?.name ?? '';
      console.error('[LinguaFlow video] No se pudo iniciar la vista previa de cámara', error);
      this.releaseCamera();
      this.videoError = errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError'
        ? 'No se concedió permiso para usar cámara y micrófono. Permite ambos permisos para grabar vídeo con sonido.'
        : 'No se pudo mostrar la cámara con imagen y sonido. Comprueba los permisos y vuelve a pulsar Activar cámara.';
      this.cameraStatus = this.videoError;
    } finally {
      this.cameraBusy = false;
      this.changeDetector.markForCheck();
    }
  }

  startVideoRecording(): void {
    if (!this.cameraReady || !this.cameraStream || this.recordingVideo || this.videoBusy) return;
    this.videoError = '';
    try {
      const mimeType = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
        .find(type => MediaRecorder.isTypeSupported(type));
      this.recorder = mimeType ? new MediaRecorder(this.cameraStream, { mimeType }) : new MediaRecorder(this.cameraStream);
      this.recordedChunks = [];
      this.recordingPausedDurationMs = 0;
      this.recordingPausedAt = 0;
      this.recorder.ondataavailable = event => { if (event.data.size) this.recordedChunks.push(event.data); };
      this.recorder.onerror = event => {
        console.error('[LinguaFlow video] MediaRecorder informó un error', event);
        this.videoError = 'El navegador detuvo la grabación. Vuelve a activar la cámara e inténtalo otra vez.';
        this.cameraStatus = this.videoError;
        this.stopRecordingTimers();
        this.recordingVideo = false;
        this.changeDetector.markForCheck();
      };
      this.recorder.onstop = () => {
        const type = this.recorder?.mimeType || 'video/webm';
        const extension = type.includes('mp4') ? 'mp4' : 'webm';
        if (!this.recordedChunks.length) {
          this.videoError = 'No se capturó ningún fotograma. Activa la cámara y vuelve a grabar.';
          this.cameraStatus = this.videoError;
          this.releaseCamera();
          this.changeDetector.markForCheck();
          return;
        }
        const file = new File(this.recordedChunks, `linguaflow-${Date.now()}.${extension}`, { type });
        const activeDuration = Math.max(.1, (10_000 - this.recordingRemainingMs) / 1000);
        this.recordingPaused = false;
        this.setVideoFile(file, Math.max(1, activeDuration));
        this.cameraStatus = `Clip listo: ${this.formattedDuration}. Pulsa Traducir vídeo para continuar.`;
        this.releaseCamera();
        this.changeDetector.markForCheck();
      };
      this.recordingStartedAt = Date.now();
      this.recordingRemainingMs = 10_000;
      this.recordingSecondsLeft = 10;
      this.recordingPaused = false;
      this.recordingVideo = true;
      this.cameraStatus = 'Iniciando MediaRecorder…';
      this.recorder.start(250);
      if (this.recorder.state !== 'recording') throw new Error('MediaRecorder no entró en estado de grabación.');
      this.cameraStatus = 'Grabando. El contador de 10 segundos ya está activo; pulsa Detener para terminar antes.';
      this.recordingSegmentStartedAt = Date.now();
      this.startRecordingTimers();
      console.info('[LinguaFlow video] Grabación iniciada; contador de 10 s activo');
    } catch (error) {
      console.error('[LinguaFlow video] No se pudo comenzar a grabar', error);
      this.stopRecordingTimers();
      this.recordingVideo = false;
      this.videoError = 'No se pudo iniciar la grabación. Mantén la vista previa abierta y vuelve a pulsar Grabar.';
      this.cameraStatus = this.videoError;
    }
  }

  stopVideoRecording(): void {
    const recorder = this.recorder;
    if (!recorder || recorder.state === 'inactive') return;
    if (recorder.state === 'recording') {
      this.recordingRemainingMs = Math.max(0, this.recordingRemainingMs - (Date.now() - this.recordingSegmentStartedAt));
    }
    this.stopRecordingTimers();
    this.recordingVideo = false;
    this.recordingPaused = false;
    this.cameraStatus = 'Finalizando y guardando el clip…';
    console.info('[LinguaFlow video] Usuario detuvo la grabación antes del límite', { remainingMs: this.recordingRemainingMs });
    recorder.stop();
  }

  private releaseCamera(): void {
    this.cameraStream?.getTracks().forEach(track => track.stop());
    this.cameraStream = undefined;
    const preview = this.cameraPreview?.nativeElement;
    if (preview) { preview.pause(); preview.srcObject = null; preview.style.display = 'none'; }
    this.cameraReady = false;
    this.cameraBusy = false;
  }

  private recordingStartedAt = 0;
  private recordingPausedAt = 0;
  private recordingPausedDurationMs = 0;

  pauseVideoRecording(): void {
    if (!this.recorder || this.recorder.state === 'inactive') return;
    if (this.recorder.state === 'recording') {
      this.recordingRemainingMs = Math.max(0, this.recordingRemainingMs - (Date.now() - this.recordingSegmentStartedAt));
      this.stopRecordingTimers();
      this.recorder.pause();
      this.recordingPaused = true;
      this.recordingPausedAt = Date.now();
    } else if (this.recorder.state === 'paused') {
      this.recorder.resume();
      this.recordingSegmentStartedAt = Date.now();
      this.startRecordingTimers();
      this.recordingPausedDurationMs += Date.now() - this.recordingPausedAt;
      this.recordingPausedAt = 0;
      this.recordingPaused = false;
    }
  }
  private startRecordingTimers(): void {
    this.stopRecordingTimers();
    this.recordingTimer = setTimeout(() => this.stopVideoRecording(), this.recordingRemainingMs);
    this.countdownTimer = setInterval(() => {
      const elapsed = Date.now() - this.recordingSegmentStartedAt;
      this.recordingSecondsLeft = Math.max(0, Math.ceil((this.recordingRemainingMs - elapsed) / 1000));
      this.changeDetector.markForCheck();
    }, 200);
  }

  private stopRecordingTimers(): void {
    if (this.recordingTimer) clearTimeout(this.recordingTimer);
    if (this.countdownTimer) clearInterval(this.countdownTimer);
    this.recordingTimer = undefined;
    this.countdownTimer = undefined;
  }

  async onVideoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (this.recordingVideo || this.videoBusy) return;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      this.videoError = 'Selecciona un archivo de vídeo válido.';
      input.value = '';
      return;
    }
    if (file.size > 500 * 1024 * 1024) {
      this.videoError = 'El vídeo no puede superar 500 MB.';
      input.value = '';
      return;
    }
    try {
      const duration = await this.readVideoDuration(file);
      this.setVideoFile(file, duration);
      this.changeDetector.markForCheck();
    } catch {
      this.videoError = 'No se pudo leer la duración del vídeo.';
      this.changeDetector.markForCheck();
    }
  }

  private readVideoDuration(file: File): Promise<number> {
    return new Promise((resolve, reject) => {
      const probe = document.createElement('video');
      const url = URL.createObjectURL(file);
      probe.preload = 'metadata';
      probe.onloadedmetadata = () => { URL.revokeObjectURL(url); resolve(probe.duration); };
      probe.onerror = () => { URL.revokeObjectURL(url); reject(new Error('metadata')); };
      probe.src = url;
    });
  }

  private setVideoFile(file: File, duration: number): void {
    if (file.size > 500 * 1024 * 1024) {
      this.videoError = 'El vídeo no puede superar 500 MB.';
      this.selectedVideo = undefined;
      return;
    }
    if (!Number.isFinite(duration) || duration < 1 || duration > 10) {
      this.videoError = 'Para mantener el procesamiento local y gratuito, el vídeo puede durar como máximo 10 segundos.';
      this.selectedVideo = undefined;
      return;
    }
    if (this.videoObjectUrl) URL.revokeObjectURL(this.videoObjectUrl);
    this.videoObjectUrl = URL.createObjectURL(file);
    this.selectedVideo = file;
    this.releaseCamera();
    this.videoDurationSeconds = duration;
    this.videoError = '';
    this.videoJob = undefined;
    if (this.dubbedVideoUrl) URL.revokeObjectURL(this.dubbedVideoUrl);
    this.dubbedVideoUrl = undefined;
  }

  async translateVideo(): Promise<void> {
    if (this.videoBusy) return;
    this.videoError = '';
    if (!this.selectedVideo) { this.videoError = 'Graba o selecciona primero un vídeo de hasta 10 segundos.'; return; }
    const source = this.sourceLanguage;
    if (source === this.targetLanguage) { this.videoError = 'El idioma de origen y el de destino deben ser distintos.'; return; }
    const accepted = window.confirm(`sync. labs ofrece en su prueba gratuita hasta 3 doblajes de vídeo al mes, con clips de hasta 15 segundos. Este vídeo dura ${this.videoDurationSeconds.toFixed(1)} s y usará una generación gratuita. Puede tener marca de agua. No se hará ningún reintento automático ni se cambiará a un plan de pago. ¿Enviar ahora?`);
    if (!accepted) return;
    this.videoBusy = true;
    this.videoStartedAt = Date.now();
    this.videoElapsedSeconds = 0;
    this.lastVideoBackendChangeAt = this.videoStartedAt;
    this.lastVideoBackendSignature = '';
    this.videoClock = setInterval(() => {
      this.videoElapsedSeconds = Math.floor((Date.now() - this.videoStartedAt) / 1000);
      this.updateEstimatedVideoProgress();
      this.changeDetector.markForCheck();
    }, 1000);
    this.videoJob = { jobId: '', status: 'queued', progress: 1, message: 'Preparando el envío al cupo gratuito de sync. labs…' };
    this.changeDetector.markForCheck();
    console.info('[LinguaFlow video] Inicio del doblaje', { durationSeconds: this.videoDurationSeconds, source, target: this.targetLanguage });
    try {
      const created = await firstValueFrom(this.translations.createVideoDub(this.selectedVideo, source, this.targetLanguage, this.videoDurationSeconds));
      this.videoJob = created;
      this.videoRecoveryId = created.jobId;
      localStorage.setItem('linguaflow_last_video_job', created.jobId);
      this.changeDetector.markForCheck();
      console.info('[LinguaFlow video] Trabajo creado por backend', { jobId: created.jobId, status: created.status, progress: created.progress });
      await this.pollDubbingJob(created.jobId);
    } catch (error) {
      const message = this.videoHttpErrorMessage(error);
      this.videoError = message.includes('SYNC_API_KEY')
        ? 'El doblaje no arrancó: Spring Boot no tiene SYNC_API_KEY. Inicia el backend con run-local-with-synclabs.ps1; no se envió el vídeo.'
        : message || 'No se pudo crear el vídeo doblado.';
      console.error('[LinguaFlow video] Falló el doblaje', error);
      console.error('[LinguaFlow video] Detalle de respuesta HTTP', {
        status: (error as { status?: number })?.status,
        url: (error as { url?: string })?.url,
        backendMessage: message,
      });
      this.videoJob = { ...(this.videoJob ?? { jobId: '', status: 'failed', progress: 0, message: '' }), status: 'failed', message: this.videoError };
      this.changeDetector.markForCheck();
    } finally {
      if (this.videoClock) clearInterval(this.videoClock);
      this.videoClock = undefined;
      this.videoBusy = false;
    }
  }

  private async pollDubbingJob(jobId: string): Promise<void> {
    const deadline = Date.now() + 10 * 60_000;
    console.info('[LinguaFlow video] Consultando estado del proveedor cada 2,5 s', { jobId });
    while (Date.now() < deadline) {
      const state = await firstValueFrom(this.translations.videoDubStatus(jobId));
      const signature = `${state.status}|${state.message}|${state.progress}`;
      if (signature !== this.lastVideoBackendSignature) {
        this.lastVideoBackendSignature = signature;
        this.lastVideoBackendChangeAt = Date.now();
        console.info('[LinguaFlow video] Avance confirmado por backend', { elapsedSeconds: this.videoElapsedSeconds, ...state });
      } else if (Date.now() - this.lastVideoBackendChangeAt >= 30_000) {
        console.warn('[LinguaFlow video] El estado del proveedor no cambia hace 30 s; el trabajo sigue pendiente', { elapsedSeconds: this.videoElapsedSeconds, status: state.status });
        this.lastVideoBackendChangeAt = Date.now();
      } else {
        console.debug('[LinguaFlow video] Sigue esperando respuesta del proveedor', { elapsedSeconds: this.videoElapsedSeconds, status: state.status });
      }
      this.videoJob = state;
      this.updateEstimatedVideoProgress();
      this.changeDetector.markForCheck();
      if (state.status === 'failed') throw new Error(state.message || 'sync. labs no pudo terminar el doblaje gratuito.');
      if (state.status === 'completed') {
        this.videoJob = { ...state, status: 'processing', message: 'Descargando el vídeo doblado…' };
        console.info('[LinguaFlow video] sync. labs terminó; descargando el vídeo final');
        const output = await firstValueFrom(this.translations.downloadDubbedVideo(jobId));
        await this.verifyPlayableMp4(output);
        if (this.dubbedVideoUrl) URL.revokeObjectURL(this.dubbedVideoUrl);
        this.dubbedVideoUrl = URL.createObjectURL(output);
        console.info('[LinguaFlow video] Vídeo final descargado y reproducible', { elapsedSeconds: this.videoElapsedSeconds, bytes: output.size, mime: output.type });
        this.videoJob = { ...state, status: 'completed', progress: 100, message: 'Vídeo doblado listo para reproducir o descargar.' };
        this.changeDetector.markForCheck();
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 2500));
    }
    throw new Error('El doblaje sigue procesándose. Mantén esta página abierta y vuelve a intentarlo en unos segundos.');
  }

  async recoverExistingVideo(showErrors = true): Promise<void> {
    const jobId = this.videoRecoveryId.trim();
    if (!jobId || this.videoBusy) return;
    this.videoError = '';
    this.videoBusy = true;
    this.videoStartedAt = Date.now();
    this.videoElapsedSeconds = 0;
    this.videoJob = { jobId, status: 'preparing', progress: 5, message: 'Recuperando el resultado existente; no se creará otro trabajo…' };
    this.videoClock = setInterval(() => {
      this.videoElapsedSeconds = Math.floor((Date.now() - this.videoStartedAt) / 1000);
      this.changeDetector.markForCheck();
    }, 1000);
    this.changeDetector.markForCheck();
    try {
      await this.pollDubbingJob(jobId);
      this.videoRecoveryId = jobId;
      localStorage.setItem('linguaflow_last_video_job', jobId);
    } catch (error) {
      const message = this.videoHttpErrorMessage(error);
      if (showErrors) this.videoError = message;
      this.videoJob = { jobId, status: 'failed', progress: 5, message };
      console.error('[LinguaFlow video] No se pudo recuperar el trabajo existente', { jobId, error });
    } finally {
      if (this.videoClock) clearInterval(this.videoClock);
      this.videoClock = undefined;
      this.videoBusy = false;
      this.changeDetector.markForCheck();
    }
  }

  private updateEstimatedVideoProgress(): void {
    if (!this.videoJob || this.videoJob.status === 'completed' || this.videoJob.status === 'failed') return;
    const elapsed = this.videoElapsedSeconds;
    // sync. labs reports rendering progress; this timer is only a fallback until the first provider update.
    const expectedSeconds = Math.max(60, Math.ceil(this.videoDurationSeconds * 8 + 30));
    const stageFloor = this.videoJob.status === 'queued' ? 5 : this.videoJob.status === 'preparing' ? 18 : this.videoJob.status === 'processing' ? 38 : 8;
    const estimate = Math.min(94, Math.max(stageFloor, Math.round((elapsed / expectedSeconds) * 90)));
    this.videoJob = { ...this.videoJob, progress: estimate };
  }

  get videoEtaSeconds(): number {
    const expectedSeconds = Math.max(60, Math.ceil(this.videoDurationSeconds * 8 + 30));
    return Math.max(0, expectedSeconds - this.videoElapsedSeconds);
  }

  get videoElapsedLabel(): string { return this.formatClock(this.videoElapsedSeconds); }
  get videoEtaLabel(): string { return this.videoEtaSeconds > 0 ? this.formatClock(this.videoEtaSeconds) : 'sin estimación'; }
  get videoStalled(): boolean { return !!this.videoBusy && Date.now() - this.lastVideoBackendChangeAt >= 30_000; }
  private formatClock(seconds: number): string { return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; }

  private async translateFreeText(text: string, source: string, target: string): Promise<string> {
    const detectedSource = source === 'auto' ? await this.detectTextLanguage(text) : source;
    const translatorApi = (window as SpeechWindow).Translator;
    if (translatorApi) {
      try {
        const translator = await translatorApi.create({ sourceLanguage: detectedSource, targetLanguage: target });
        return await translator.translate(text);
      } catch { /* use the no-key free translation fallback below */ }
    }
    const chunks = this.splitTranslationText(text, 450);
    if (chunks.reduce((total, chunk) => total + new TextEncoder().encode(chunk).length, 0) > 5_000) {
      throw new Error('El servicio gratuito permite hasta 5.000 caracteres al día. Prueba con un mensaje corto.');
    }
    const translatedChunks: string[] = [];
    for (const chunk of chunks) {
      const query = new URLSearchParams({ q: chunk, langpair: `${detectedSource}|${target}` });
      const response = await fetch(`https://api.mymemory.translated.net/get?${query.toString()}`);
      if (!response.ok) throw new Error('No respondió el servicio gratuito de traducción. Comprueba internet e inténtalo otra vez.');
      const payload = await response.json() as { responseStatus?: number | string; responseDetails?: string; responseData?: { translatedText?: string } };
      const translated = payload.responseData?.translatedText?.trim();
      const status = Number(payload.responseStatus ?? 0);
      if (!translated || (status && (status < 200 || status >= 300)) || /invalid source language/i.test(translated)) {
        throw new Error(payload.responseDetails || (status === 429 || status === 456
          ? 'MyMemory alcanzó el límite gratuito diario. Inténtalo mañana.'
          : `MyMemory no devolvió una traducción válida${translated ? `: ${translated}` : '.'}`));
      }
      translatedChunks.push(translated);
    }
    return translatedChunks.join(' ');
  }

  private async detectTextLanguage(text: string): Promise<string> {
    const detector = (window as SpeechWindow).LanguageDetector;
    if (detector) {
      try {
        const guesses = await (await detector.create()).detect(text);
        const best = guesses[0]?.detectedLanguage?.split('-')[0];
        if (best && this.languages.some(language => language.code === best)) return best;
      } catch { /* use the local fallback below */ }
    }
    const normalized = ` ${text.toLocaleLowerCase()} `;
    if (/[ñ¿¡áéíóú]/.test(normalized) || /\b(hola|como|cómo|estas|estás|gracias|buenos|buenas|quiero|llamo|por favor)\b/.test(normalized)) return 'es';
    if (/[ãõç]/.test(normalized) || /\b(olá|obrigado|obrigada|você|está|bom dia)\b/.test(normalized)) return 'pt';
    if (/[àâçèéêëîïôûùüÿœ]/.test(normalized) || /\b(bonjour|merci|comment|vous|je suis)\b/.test(normalized)) return 'fr';
    if (/[äöüß]/.test(normalized) || /\b(hallo|danke|wie|ich bin)\b/.test(normalized)) return 'de';
    if (/[ìò]/.test(normalized) || /\b(ciao|grazie|come|buongiorno)\b/.test(normalized)) return 'it';
    return 'en';
  }

  private splitTranslationText(text: string, maxBytes: number): string[] {
    const chunks: string[] = [];
    let current = '';
    for (const word of text.trim().split(/\s+/)) {
      const candidate = current ? `${current} ${word}` : word;
      if (new TextEncoder().encode(candidate).length > maxBytes && current) {
        chunks.push(current);
        current = word;
      } else current = candidate;
    }
    if (current) chunks.push(current);
    return chunks;
  }

  private async createLocalDubbedVideoFromAudio(audioBlob: Blob): Promise<void> {
    const video = this.sourceVideo?.nativeElement;
    if (!video || !this.videoPreviewUrl) throw new Error('Abre la vista previa del vídeo antes de traducirlo.');
    if (!audioBlob.size) throw new Error('ElevenLabs no generó el audio doblado.');
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    audio.preload = 'auto';
    await new Promise<void>((resolve, reject) => {
      audio.onloadedmetadata = () => resolve();
      audio.onerror = () => reject(new Error('No se pudo abrir el audio generado por el backend.'));
      audio.load();
    });
    const mediaAudio = audio as HTMLAudioElement & { captureStream?: () => MediaStream; mozCaptureStream?: () => MediaStream };
    const audioStream = mediaAudio.captureStream?.() ?? mediaAudio.mozCaptureStream?.();
    if (!audioStream?.getAudioTracks().length) {
      URL.revokeObjectURL(audioUrl);
      throw new Error('El navegador no pudo leer el audio del backend para unirlo al vídeo.');
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280; canvas.height = video.videoHeight || 720;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('El navegador no pudo preparar el vídeo.');
    video.currentTime = 0;
    const wasMuted = video.muted;
    video.muted = true;
    const videoEnded = new Promise<void>(resolve => { video.onended = () => resolve(); });
    let raf = 0;
    const draw = () => { if (video.readyState >= 2) context.drawImage(video, 0, 0, canvas.width, canvas.height); if (!video.ended) raf = requestAnimationFrame(draw); };
    draw();
    const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...audioStream.getAudioTracks()]);
    const mime = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(type => MediaRecorder.isTypeSupported(type));
    if (!mime) throw new Error('Este navegador no puede crear una descarga WebM.');
    const output = new MediaRecorder(stream, { mimeType: mime });
    const chunks: BlobPart[] = [];
    const finished = new Promise<void>((resolve, reject) => {
      output.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      output.onerror = () => reject(new Error('Falló la grabación del resultado.'));
      output.onstop = () => resolve();
    });
    output.start(250);
    this.videoJob = { jobId: this.videoJob?.jobId ?? '', status: 'processing', progress: 65, message: `Generando el vídeo con voz en ${this.languages.find(language => language.code === this.targetLanguage)?.name ?? this.targetLanguage}…` };
    audio.currentTime = 0;
    const audioEnded = new Promise<void>(resolve => { audio.onended = () => resolve(); });
    await Promise.all([video.play(), audio.play()]);
    await Promise.all([audioEnded, videoEnded]);
    cancelAnimationFrame(raf);
    output.stop(); await finished;
    audio.pause();
    video.muted = wasMuted;
    audioStream.getTracks().forEach(track => track.stop());
    URL.revokeObjectURL(audioUrl);
    const blob = new Blob(chunks, { type: mime });
    if (this.dubbedVideoUrl) URL.revokeObjectURL(this.dubbedVideoUrl);
    this.dubbedVideoUrl = URL.createObjectURL(blob);
  }

  clearVideo(): void {
    this.releaseCamera();
    if (this.videoObjectUrl) URL.revokeObjectURL(this.videoObjectUrl);
    if (this.dubbedVideoUrl) URL.revokeObjectURL(this.dubbedVideoUrl);
    this.videoObjectUrl = undefined;
    this.dubbedVideoUrl = undefined;
    this.selectedVideo = undefined;
    this.videoJob = undefined;
    this.videoError = '';
    this.videoDurationSeconds = 0;
  }

  get videoPreviewUrl(): string | undefined { return this.videoObjectUrl; }
  get formattedDuration(): string {
    const seconds = Math.max(0, Math.round(this.videoDurationSeconds));
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }

  copyTranslation(): void {
    if (this.result) void navigator.clipboard.writeText(this.result.translatedText);
  }

  ngOnDestroy(): void {
    if (this.videoClock) clearInterval(this.videoClock);
    this.recognition?.stop();
    this.recorder?.state === 'recording' && this.recorder.stop();
    this.cameraStream?.getTracks().forEach(track => track.stop());
    this.stopRecordingTimers();
    if (this.videoObjectUrl) URL.revokeObjectURL(this.videoObjectUrl);
    if (this.dubbedVideoUrl) URL.revokeObjectURL(this.dubbedVideoUrl);
  }

  private locale(code: string): string {
    return ({ es: 'es-ES', en: 'en-US', fr: 'fr-FR', de: 'de-DE', it: 'it-IT', pt: 'pt-PT', ja: 'ja-JP', zh: 'zh-CN', ar: 'ar-SA' } as Record<string, string>)[code] ?? 'es-ES';
  }

  private errorMessage(error: { error?: { message?: string }; status?: number }): string {
    if (error.status === 401) return 'La solicitud de traducción recibió HTTP 401. La sesión se verificará por separado para confirmar si el token fue rechazado.';
    if (error.status === 403) return 'El backend denegó esta operación (HTTP 403). La sesión de Google se conserva; revisa el log de Spring Boot.';
    const body = error.error as { message?: string; detail?: string } | undefined;
    return body?.message ?? body?.detail ?? 'No se pudo traducir. Revisa la conexión y la configuración del proveedor.';
  }

  private videoHttpErrorMessage(error: unknown): string {
    const response = error as { status?: number; message?: string; error?: unknown };
    const detail = this.backendErrorDetail(response?.error);
    if (detail) return detail;
    if (response?.status === 0) return 'No se pudo contactar con Spring Boot en localhost:8080. Comprueba que el backend siga activo y revisa su consola.';
    if (response?.status === 401) return 'Spring Boot respondió HTTP 401, pero no incluyó el motivo en la respuesta. Revisa el log del backend y la petición que falló.';
    if (response?.status === 403) return 'El backend denegó la solicitud de doblaje (HTTP 403). La sesión de Google se conserva; revisa el log de Spring Boot para ver la causa.';
    if (response?.status) return `El backend respondió HTTP ${response.status}${response.message ? `: ${response.message}` : ''}. Revisa la consola de Spring Boot para ver la causa.`;
    return response?.message || 'No se pudo crear el vídeo doblado. Revisa la consola del backend.';
  }

  private backendErrorDetail(body: unknown, depth = 0): string {
    if (depth > 4 || body == null) return '';
    if (typeof body === 'string') {
      const trimmed = body.trim();
      if (!trimmed) return '';
      try { return this.backendErrorDetail(JSON.parse(trimmed), depth + 1); }
      catch { return trimmed; }
    }
    if (typeof body !== 'object') return '';
    const record = body as Record<string, unknown>;
    for (const key of ['detail', 'message', 'error_description', 'error', 'title', 'reason', 'cause']) {
      const value = record[key];
      if (typeof value === 'string' && value.trim()) return value.trim();
      const nested = this.backendErrorDetail(value, depth + 1);
      if (nested) return nested;
    }
    return '';
  }

  private async verifyPlayableMp4(blob: Blob): Promise<void> {
    if (!blob.size) throw new Error('Spring Boot devolvió un vídeo vacío (0 bytes). No se marcará como completado.');
    if (blob.size > 500 * 1024 * 1024) throw new Error('El vídeo descargado supera el límite local de 500 MB.');
    if (blob.type && !blob.type.toLowerCase().includes('video/mp4')) {
      throw new Error(`Spring Boot devolvió Content-Type "${blob.type}" en vez de video/mp4.`);
    }
    const header = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    const signature = header.length >= 8 ? String.fromCharCode(...header.slice(4, 8)) : '';
    if (signature !== 'ftyp') {
      const sample = new TextDecoder().decode(header).replace(/[\r\n\t]+/g, ' ').trim();
      throw new Error(`El archivo recibido no tiene firma MP4 (ftyp). Primeros bytes: ${sample || '(vacío)'}`);
    }
    const objectUrl = URL.createObjectURL(blob);
    const probe = document.createElement('video');
    probe.preload = 'metadata';
    probe.muted = true;
    try {
      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(() => reject(new Error('El navegador no pudo leer los metadatos del MP4 descargado en 15 segundos.')), 15_000);
        probe.onloadedmetadata = () => {
          window.clearTimeout(timer);
          if (!Number.isFinite(probe.duration) || probe.duration <= 0 || probe.videoWidth <= 0 || probe.videoHeight <= 0) {
            reject(new Error('El MP4 no contiene metadatos de vídeo reproducibles.'));
            return;
          }
          resolve();
        };
        probe.onerror = () => {
          window.clearTimeout(timer);
          reject(new Error('El navegador no pudo decodificar el MP4 descargado.'));
        };
        probe.src = objectUrl;
        probe.load();
      });
    } finally {
      probe.removeAttribute('src');
      probe.load();
      URL.revokeObjectURL(objectUrl);
    }
  }
}
