import { Injectable, signal } from '@angular/core';

export type AppLocale = 'es' | 'fr' | 'en' | 'it' | 'fa' | 'uk' | 'ar' | 'ja';

const dictionaries: Partial<Record<AppLocale, Record<string, string>>> = {
  en: {
    'Inicio': 'Home', 'Iniciar sesión': 'Sign in', 'Crear cuenta': 'Create account',
    'COMUNICACIÓN SIN FRONTERAS': 'COMMUNICATION WITHOUT BORDERS',
    'Las palabras cambian.': 'Words change.', 'El significado nos une.': 'Meaning brings us together.',
    'Descubre una nueva manera de comunicarte con el mundo. Traduce textos, comprende expresiones y conecta con personas en diferentes idiomas de forma natural.': 'Discover a new way to communicate with the world. Translate text, understand expressions, and connect naturally with people in different languages.',
    'Comenzar ahora': 'Get started', 'Ya tengo una cuenta': 'I already have an account',
    'Traducción natural': 'Natural translation', 'Múltiples idiomas': 'Multiple languages', 'Traducción por voz': 'Voice translation',
    'TRADUCCIÓN INTELIGENTE': 'SMART TRANSLATION', 'Español': 'Spanish', 'Francés': 'French',
    'Las palabras conectan el mundo.': 'Words connect the world.', 'Un mundo, muchas maneras de hablar.': 'One world, many ways to speak.',
    'Volver al inicio': 'Back to home', 'Acceso o registro': 'Sign in or register', 'Bienvenido de nuevo': 'Welcome back',
    'Inicia sesión con tu correo o continúa con Google.': 'Sign in with your email or continue with Google.',
    'Correo electrónico': 'Email address', 'Contraseña': 'Password', 'Tu contraseña': 'Your password',
    'El correo es obligatorio.': 'Email is required.', 'Escribe un correo válido.': 'Enter a valid email address.',
    'La contraseña es obligatoria.': 'Password is required.', 'Recordar sesión': 'Keep me signed in',
    'Iniciando sesión…': 'Signing in…', 'Crea tu cuenta': 'Create your account',
    'Regístrate con tus datos o utiliza Google directamente.': 'Register with your details or continue directly with Google.',
    'Nombre': 'Name', 'Tu nombre': 'Your name', 'El nombre es obligatorio.': 'Name is required.',
    'Escribe al menos 2 caracteres.': 'Enter at least 2 characters.', 'Mínimo 8 caracteres': 'At least 8 characters',
    'Debe tener al menos 8 caracteres.': 'Must be at least 8 characters.', 'Confirmar contraseña': 'Confirm password',
    'Repite tu contraseña': 'Enter your password again', 'Confirma tu contraseña.': 'Confirm your password.',
    'Creando cuenta…': 'Creating account…', 'o': 'or', 'Conectando…': 'Connecting…',
    'Continuar con Google': 'Continue with Google', 'Google inicia sesión o crea tu cuenta directamente; no necesitas llenar los campos de arriba.': 'Google will sign you in or create your account; you do not need to fill in the fields above.',
    'TU ESPACIO DE TRADUCCIÓN': 'YOUR TRANSLATION SPACE', 'Conecta en cualquier idioma.': 'Connect in any language.',
    'Escribe, dicta o sube un audio y obtén tu traducción.': 'Type, dictate, or upload audio to get your translation.',
    'DOBLAJE CON TU VOZ': 'DUB WITH YOUR VOICE', 'Traduce un vídeo': 'Translate a video',
    'Graba un clip de hasta 10 segundos, selecciona el idioma de destino y genera el doblaje con tu voz. El origen se detecta automáticamente.': 'Record a clip up to 10 seconds, choose the target language, and create a dub in your voice. The source language is detected automatically.',
    'sync. labs · prueba gratis': 'sync. labs · free trial', 'Recuperar un trabajo ya creado': 'Recover an existing job',
    'Pega el ID del trabajo de la consola': 'Paste the job ID from the console', 'Recuperar vídeo existente': 'Recover existing video',
    'Solo consulta y descarga el resultado existente; no crea una generación nueva.': 'Checks and downloads the existing result; does not create a new generation.',
    'Idioma de origen': 'Source language', 'Idioma de destino': 'Target language', 'Detectar idioma': 'Detect language',
    '“Detectar idioma” viene seleccionado por defecto.': '“Detect language” is selected by default.',
    'Abriendo cámara…': 'Opening camera…', '◉ Activar cámara': '◉ Turn on camera', '● Grabar (máx. 10 s)': '● Record (max 10 s)',
    'Pausado': 'Paused', '▶ Continuar': '▶ Resume', 'Ⅱ Pausar': 'Ⅱ Pause', '■ Detener y usar vídeo': '■ Stop and use video',
    '＋ Seleccionar vídeo': '＋ Select video', 'Vista previa de cámara': 'Camera preview', 'Vídeo original': 'Original video',
    'Grabación pausada': 'Recording paused', 'Grabando desde cámara y micrófono': 'Recording from camera and microphone',
    'Vista previa lista. Pulsa Grabar cuando estés preparado.': 'Preview ready. Press Record when you are ready.',
    'Tu vídeo aparecerá aquí': 'Your video will appear here', 'Pulsa Grabar o Seleccionar vídeo': 'Press Record or Select video',
    'Quitar vídeo': 'Remove video', 'Vídeo traducido': 'Translated video', 'El resultado aparecerá aquí': 'The result will appear here',
    'Se genera al pulsar Traducir vídeo': 'Created when you press Translate video', 'Descargar vídeo traducido': 'Download translated video',
    'Avance estimado:': 'Estimated progress:', 'Transcurrido': 'Elapsed', 'estimado restante': 'estimated remaining',
    'El proveedor no ha cambiado de estado en 30 segundos; puede estar tardando más de lo previsto.': 'The provider has not changed status for 30 seconds; it may be taking longer than expected.',
    'Intentar otro vídeo': 'Try another video', 'Traducir vídeo →': 'Translate video →', 'Generando doblaje…': 'Creating dub…',
    'Activa la cámara para verte. Después pulsa Grabar; Detener guarda el clip antes de los 10 segundos si lo necesitas.': 'Turn on the camera to see yourself. Then press Record; press Stop to save the clip before 10 seconds if needed.',
    'Traducir de': 'Translate from', 'Intercambiar idiomas': 'Swap languages', 'Texto de origen': 'Source text',
    'Limpiar': 'Clear', 'Escribe o pega aquí el texto que quieres traducir…': 'Type or paste the text you want to translate here…',
    'Detener': 'Stop', 'Dictar': 'Dictate', '＋ Subir audio': '＋ Upload audio', 'Quitar audio': 'Remove audio',
    'Traducción': 'Translation', 'Preparando tu traducción…': 'Preparing your translation…', 'Traducción lista': 'Translation ready',
    'Copiar': 'Copy', 'Tu traducción aparecerá aquí.': 'Your translation will appear here.',
    'Texto y audio se envían a los proveedores configurados para procesarlos.': 'Text and audio are sent to the configured providers for processing.',
    'Traduciendo audio…': 'Translating audio…', 'Traduciendo…': 'Translating…', 'Traducir →': 'Translate →',
    'Cerrar sesión': 'Sign out', 'Cerrar': 'Close', 'One world, many ways to speak.': 'One world, many ways to speak.'
  },
  fr: {
    'Inicio': 'Accueil', 'Iniciar sesión': 'Se connecter', 'Crear cuenta': 'Créer un compte',
    'COMUNICACIÓN SIN FRONTERAS': 'COMMUNICATION SANS FRONTIÈRES', 'Las palabras cambian.': 'Les mots changent.',
    'El significado nos une.': 'Le sens nous unit.',
    'Descubre una nueva manera de comunicarte con el mundo. Traduce textos, comprende expresiones y conecta con personas en diferentes idiomas de forma natural.': 'Découvrez une nouvelle façon de communiquer avec le monde. Traduisez des textes, comprenez des expressions et échangez naturellement dans différentes langues.',
    'Comenzar ahora': 'Commencer', 'Ya tengo una cuenta': 'J’ai déjà un compte', 'Traducción natural': 'Traduction naturelle',
    'Múltiples idiomas': 'Plusieurs langues', 'Traducción por voz': 'Traduction vocale', 'TRADUCCIÓN INTELIGENTE': 'TRADUCTION INTELLIGENTE',
    'Español': 'Espagnol', 'Francés': 'Français', 'Las palabras conectan el mundo.': 'Les mots rapprochent le monde.',
    'Un mundo, muchas maneras de hablar.': 'Un monde, mille façons de parler.', 'Volver al inicio': 'Retour à l’accueil',
    'Acceso o registro': 'Connexion ou inscription', 'Bienvenido de nuevo': 'Ravi de vous revoir',
    'Inicia sesión con tu correo o continúa con Google.': 'Connectez-vous avec votre e-mail ou continuez avec Google.',
    'Correo electrónico': 'Adresse e-mail', 'Contraseña': 'Mot de passe', 'Tu contraseña': 'Votre mot de passe',
    'El correo es obligatorio.': 'L’adresse e-mail est obligatoire.', 'Escribe un correo válido.': 'Saisissez une adresse e-mail valide.',
    'La contraseña es obligatoria.': 'Le mot de passe est obligatoire.', 'Recordar sesión': 'Rester connecté',
    'Iniciando sesión…': 'Connexion…', 'Crea tu cuenta': 'Créez votre compte',
    'Regístrate con tus datos o utiliza Google directamente.': 'Inscrivez-vous ou continuez directement avec Google.',
    'Nombre': 'Nom', 'Tu nombre': 'Votre nom', 'El nombre es obligatorio.': 'Le nom est obligatoire.',
    'Escribe al menos 2 caracteres.': 'Saisissez au moins 2 caractères.', 'Mínimo 8 caracteres': '8 caractères minimum',
    'Debe tener al menos 8 caracteres.': '8 caractères minimum.', 'Confirmar contraseña': 'Confirmer le mot de passe',
    'Repite tu contraseña': 'Saisissez à nouveau votre mot de passe', 'Confirma tu contraseña.': 'Confirmez votre mot de passe.',
    'Creando cuenta…': 'Création du compte…', 'o': 'ou', 'Conectando…': 'Connexion…',
    'Continuar con Google': 'Continuer avec Google', 'Google inicia sesión o crea tu cuenta directamente; no necesitas llenar los campos de arriba.': 'Google vous connecte ou crée votre compte ; inutile de remplir les champs ci-dessus.',
    'TU ESPACIO DE TRADUCCIÓN': 'VOTRE ESPACE DE TRADUCTION', 'Conecta en cualquier idioma.': 'Échangez dans toutes les langues.',
    'Escribe, dicta o sube un audio y obtén tu traducción.': 'Écrivez, dictez ou importez un audio pour obtenir votre traduction.',
    'DOBLAJE CON TU VOZ': 'DOUBLAGE AVEC VOTRE VOIX', 'Traduce un vídeo': 'Traduire une vidéo',
    'Graba un clip de hasta 10 segundos, selecciona el idioma de destino y genera el doblaje con tu voz. El origen se detecta automáticamente.': 'Enregistrez un clip de 10 secondes maximum, choisissez la langue cible et créez le doublage avec votre voix. La langue source est détectée automatiquement.',
    'sync. labs · prueba gratis': 'sync. labs · essai gratuit', 'Recuperar un trabajo ya creado': 'Récupérer un travail existant',
    'Pega el ID del trabajo de la consola': 'Collez l’identifiant du travail', 'Recuperar vídeo existente': 'Récupérer la vidéo',
    'Solo consulta y descarga el resultado existente; no crea una generación nueva.': 'Consulte et télécharge le résultat existant sans lancer une nouvelle génération.',
    'Idioma de origen': 'Langue source', 'Idioma de destino': 'Langue cible', 'Detectar idioma': 'Détecter la langue',
    '“Detectar idioma” viene seleccionado por defecto.': 'La détection automatique est sélectionnée par défaut.',
    'Abriendo cámara…': 'Ouverture de la caméra…', '◉ Activar cámara': '◉ Activer la caméra', '● Grabar (máx. 10 s)': '● Enregistrer (10 s max.)',
    'Pausado': 'En pause', '▶ Continuar': '▶ Reprendre', 'Ⅱ Pausar': 'Ⅱ Pause', '■ Detener y usar vídeo': '■ Arrêter et utiliser la vidéo',
    '＋ Seleccionar vídeo': '＋ Choisir une vidéo', 'Vista previa de cámara': 'Aperçu de la caméra', 'Vídeo original': 'Vidéo originale',
    'Grabación pausada': 'Enregistrement en pause', 'Grabando desde cámara y micrófono': 'Enregistrement avec la caméra et le micro',
    'Vista previa lista. Pulsa Grabar cuando estés preparado.': 'Aperçu prêt. Appuyez sur Enregistrer quand vous êtes prêt.',
    'Tu vídeo aparecerá aquí': 'Votre vidéo apparaîtra ici', 'Pulsa Grabar o Seleccionar vídeo': 'Appuyez sur Enregistrer ou choisissez une vidéo',
    'Quitar vídeo': 'Retirer la vidéo', 'Vídeo traducido': 'Vidéo traduite', 'El resultado aparecerá aquí': 'Le résultat apparaîtra ici',
    'Se genera al pulsar Traducir vídeo': 'Généré en appuyant sur Traduire la vidéo', 'Descargar vídeo traducido': 'Télécharger la vidéo traduite',
    'Avance estimado:': 'Progression estimée :', 'Transcurrido': 'Écoulé', 'estimado restante': 'restant estimé',
    'Intentar otro vídeo': 'Essayer une autre vidéo', 'Traducir vídeo →': 'Traduire la vidéo →', 'Generando doblaje…': 'Création du doublage…',
    'Activa la cámara para verte. Después pulsa Grabar; Detener guarda el clip antes de los 10 segundos si lo necesitas.': 'Activez la caméra pour vous voir, puis appuyez sur Enregistrer. Arrêtez avant 10 secondes si nécessaire.',
    'Traducir de': 'Traduire de', 'Intercambiar idiomas': 'Inverser les langues', 'Texto de origen': 'Texte source', 'Limpiar': 'Effacer',
    'Escribe o pega aquí el texto que quieres traducir…': 'Écrivez ou collez le texte à traduire ici…', 'Detener': 'Arrêter', 'Dictar': 'Dicter',
    '＋ Subir audio': '＋ Importer un audio', 'Quitar audio': 'Retirer l’audio', 'Traducción': 'Traduction',
    'Preparando tu traducción…': 'Préparation de la traduction…', 'Traducción lista': 'Traduction terminée', 'Copiar': 'Copier',
    'Tu traducción aparecerá aquí.': 'Votre traduction apparaîtra ici.',
    'Texto y audio se envían a los proveedores configurados para procesarlos.': 'Le texte et l’audio sont envoyés aux services configurés pour traitement.',
    'Traduciendo audio…': 'Traduction de l’audio…', 'Traduciendo…': 'Traduction…', 'Traducir →': 'Traduire →',
    'Cerrar sesión': 'Se déconnecter', 'Cerrar': 'Fermer'
  },
  it: {
    'Inicio': 'Home', 'Iniciar sesión': 'Accedi', 'Crear cuenta': 'Crea account', 'COMUNICACIÓN SIN FRONTERAS': 'COMUNICAZIONE SENZA CONFINI',
    'Las palabras cambian.': 'Le parole cambiano.', 'El significado nos une.': 'Il significato ci unisce.',
    'Descubre una nueva manera de comunicarte con el mundo. Traduce textos, comprende expresiones y conecta con personas en diferentes idiomas de forma natural.': 'Scopri un nuovo modo di comunicare con il mondo. Traduci testi, comprendi espressioni e connettiti con persone in altre lingue in modo naturale.',
    'Comenzar ahora': 'Inizia ora', 'Ya tengo una cuenta': 'Ho già un account', 'Traducción natural': 'Traduzione naturale',
    'Múltiples idiomas': 'Più lingue', 'Traducción por voz': 'Traduzione vocale', 'TRADUCCIÓN INTELIGENTE': 'TRADUZIONE INTELLIGENTE',
    'Español': 'Spagnolo', 'Francés': 'Francese', 'Las palabras conectan el mundo.': 'Le parole uniscono il mondo.',
    'Un mundo, muchas maneras de hablar.': 'Un mondo, tanti modi di parlare.', 'Volver al inicio': 'Torna alla home',
    'Acceso o registro': 'Accesso o registrazione', 'Bienvenido de nuevo': 'Bentornato',
    'Inicia sesión con tu correo o continúa con Google.': 'Accedi con la tua e-mail o continua con Google.', 'Correo electrónico': 'Indirizzo e-mail',
    'Contraseña': 'Password', 'Tu contraseña': 'La tua password', 'El correo es obligatorio.': 'L’e-mail è obbligatoria.',
    'Escribe un correo válido.': 'Inserisci un indirizzo e-mail valido.', 'La contraseña es obligatoria.': 'La password è obbligatoria.',
    'Recordar sesión': 'Ricordami', 'Iniciando sesión…': 'Accesso in corso…', 'Crea tu cuenta': 'Crea il tuo account',
    'Regístrate con tus datos o utiliza Google directamente.': 'Registrati con i tuoi dati o continua direttamente con Google.',
    'Nombre': 'Nome', 'Tu nombre': 'Il tuo nome', 'El nombre es obligatorio.': 'Il nome è obbligatorio.', 'Escribe al menos 2 caracteres.': 'Inserisci almeno 2 caratteri.',
    'Mínimo 8 caracteres': 'Almeno 8 caratteri', 'Debe tener al menos 8 caracteres.': 'Deve contenere almeno 8 caratteri.',
    'Confirmar contraseña': 'Conferma password', 'Repite tu contraseña': 'Inserisci di nuovo la password', 'Confirma tu contraseña.': 'Conferma la password.',
    'Creando cuenta…': 'Creazione account…', 'o': 'oppure', 'Conectando…': 'Connessione…', 'Continuar con Google': 'Continua con Google',
    'Google inicia sesión o crea tu cuenta directamente; no necesitas llenar los campos de arriba.': 'Google accede o crea il tuo account; non serve compilare i campi sopra.',
    'TU ESPACIO DE TRADUCCIÓN': 'IL TUO SPAZIO DI TRADUZIONE', 'Conecta en cualquier idioma.': 'Connettiti in qualsiasi lingua.',
    'Escribe, dicta o sube un audio y obtén tu traducción.': 'Scrivi, detta o carica un audio e ottieni la traduzione.',
    'DOBLAJE CON TU VOZ': 'DOPPIAGGIO CON LA TUA VOCE', 'Traduce un vídeo': 'Traduci un video',
    'Graba un clip de hasta 10 segundos, selecciona el idioma de destino y genera el doblaje con tu voz. El origen se detecta automáticamente.': 'Registra un clip fino a 10 secondi, scegli la lingua di destinazione e crea il doppiaggio con la tua voce. La lingua di origine viene rilevata automaticamente.',
    'sync. labs · prueba gratis': 'sync. labs · prova gratuita', 'Recuperar un trabajo ya creado': 'Recupera un lavoro esistente', 'Pega el ID del trabajo de la consola': 'Incolla l’ID del lavoro',
    'Recuperar vídeo existente': 'Recupera video esistente', 'Solo consulta y descarga el resultado existente; no crea una generación nueva.': 'Controlla e scarica il risultato esistente senza avviare una nuova generazione.',
    'Idioma de origen': 'Lingua di origine', 'Idioma de destino': 'Lingua di destinazione', 'Detectar idioma': 'Rileva lingua', '“Detectar idioma” viene seleccionado por defecto.': 'Il rilevamento automatico è selezionato per impostazione predefinita.',
    'Abriendo cámara…': 'Apertura della fotocamera…', '◉ Activar cámara': '◉ Attiva fotocamera', '● Grabar (máx. 10 s)': '● Registra (max 10 s)', 'Pausado': 'In pausa', '▶ Continuar': '▶ Riprendi', 'Ⅱ Pausar': 'Ⅱ Pausa',
    '■ Detener y usar vídeo': '■ Ferma e usa il video', '＋ Seleccionar vídeo': '＋ Seleziona video', 'Vista previa de cámara': 'Anteprima fotocamera', 'Vídeo original': 'Video originale',
    'Grabación pausada': 'Registrazione in pausa', 'Grabando desde cámara y micrófono': 'Registrazione da fotocamera e microfono', 'Vista previa lista. Pulsa Grabar cuando estés preparado.': 'Anteprima pronta. Premi Registra quando vuoi.',
    'Tu vídeo aparecerá aquí': 'Il tuo video apparirà qui', 'Pulsa Grabar o Seleccionar vídeo': 'Premi Registra o seleziona un video', 'Quitar vídeo': 'Rimuovi video', 'Vídeo traducido': 'Video tradotto', 'El resultado aparecerá aquí': 'Il risultato apparirà qui',
    'Se genera al pulsar Traducir vídeo': 'Viene creato premendo Traduci video', 'Descargar vídeo traducido': 'Scarica video tradotto', 'Avance estimado:': 'Avanzamento stimato:', 'Transcurrido': 'Trascorso', 'estimado restante': 'rimanente stimato',
    'Intentar otro vídeo': 'Prova un altro video', 'Traducir vídeo →': 'Traduci video →', 'Generando doblaje…': 'Creazione doppiaggio…', 'Activa la cámara para verte. Después pulsa Grabar; Detener guarda el clip antes de los 10 segundos si lo necesitas.': 'Attiva la fotocamera per vederti, poi premi Registra. Ferma prima di 10 secondi se necessario.',
    'Traducir de': 'Traduci da', 'Intercambiar idiomas': 'Inverti lingue', 'Texto de origen': 'Testo originale', 'Limpiar': 'Cancella', 'Escribe o pega aquí el texto que quieres traducir…': 'Scrivi o incolla qui il testo da tradurre…', 'Detener': 'Ferma', 'Dictar': 'Detta', '＋ Subir audio': '＋ Carica audio', 'Quitar audio': 'Rimuovi audio',
    'Traducción': 'Traduzione', 'Preparando tu traducción…': 'Preparazione traduzione…', 'Traducción lista': 'Traduzione pronta', 'Copiar': 'Copia', 'Tu traducción aparecerá aquí.': 'La traduzione apparirà qui.', 'Texto y audio se envían a los proveedores configurados para procesarlos.': 'Testo e audio vengono inviati ai servizi configurati per l’elaborazione.', 'Traduciendo audio…': 'Traduzione audio…', 'Traduciendo…': 'Traduzione…', 'Traducir →': 'Traduci →', 'Cerrar sesión': 'Esci', 'Cerrar': 'Chiudi'
  },
  fa: {
    'Inicio': 'خانه', 'Iniciar sesión': 'ورود', 'Crear cuenta': 'ایجاد حساب', 'COMUNICACIÓN SIN FRONTERAS': 'ارتباط بدون مرز', 'Las palabras cambian.': 'واژه‌ها تغییر می‌کنند.', 'El significado nos une.': 'معنا ما را به هم پیوند می‌دهد.',
    'Descubre una nueva manera de comunicarte con el mundo. Traduce textos, comprende expresiones y conecta con personas en diferentes idiomas de forma natural.': 'راه تازه‌ای برای ارتباط با جهان کشف کنید. متن‌ها را ترجمه کنید، عبارت‌ها را بفهمید و به‌طور طبیعی با افراد به زبان‌های گوناگون ارتباط بگیرید.',
    'Comenzar ahora': 'همین حالا شروع کنید', 'Ya tengo una cuenta': 'از قبل حساب دارم', 'Traducción natural': 'ترجمه روان', 'Múltiples idiomas': 'زبان‌های گوناگون', 'Traducción por voz': 'ترجمه صوتی',
    'TRADUCCIÓN INTELIGENTE': 'ترجمه هوشمند', 'Español': 'اسپانیایی', 'Francés': 'فرانسوی', 'Las palabras conectan el mundo.': 'واژه‌ها جهان را به هم پیوند می‌دهند.', 'Un mundo, muchas maneras de hablar.': 'یک جهان، راه‌های بسیار برای گفتگو.',
    'Volver al inicio': 'بازگشت به خانه', 'Acceso o registro': 'ورود یا ثبت‌نام', 'Bienvenido de nuevo': 'خوش آمدید', 'Inicia sesión con tu correo o continúa con Google.': 'با ایمیل وارد شوید یا با گوگل ادامه دهید.', 'Correo electrónico': 'ایمیل', 'Contraseña': 'گذرواژه', 'Tu contraseña': 'گذرواژه شما', 'El correo es obligatorio.': 'وارد کردن ایمیل الزامی است.', 'Escribe un correo válido.': 'یک ایمیل معتبر وارد کنید.', 'La contraseña es obligatoria.': 'وارد کردن گذرواژه الزامی است.', 'Recordar sesión': 'مرا به خاطر بسپار', 'Iniciando sesión…': 'در حال ورود…', 'Crea tu cuenta': 'حساب خود را بسازید', 'Regístrate con tus datos o utiliza Google directamente.': 'با اطلاعات خود ثبت‌نام کنید یا مستقیماً با گوگل ادامه دهید.', 'Nombre': 'نام', 'Tu nombre': 'نام شما', 'El nombre es obligatorio.': 'وارد کردن نام الزامی است.', 'Escribe al menos 2 caracteres.': 'حداقل ۲ نویسه وارد کنید.', 'Mínimo 8 caracteres': 'حداقل ۸ نویسه', 'Debe tener al menos 8 caracteres.': 'باید حداقل ۸ نویسه باشد.', 'Confirmar contraseña': 'تأیید گذرواژه', 'Repite tu contraseña': 'گذرواژه را دوباره وارد کنید', 'Confirma tu contraseña.': 'گذرواژه را تأیید کنید.', 'Creando cuenta…': 'در حال ساخت حساب…', 'o': 'یا', 'Conectando…': 'در حال اتصال…', 'Continuar con Google': 'ادامه با گوگل', 'Google inicia sesión o crea tu cuenta directamente; no necesitas llenar los campos de arriba.': 'گوگل شما را وارد می‌کند یا حسابتان را می‌سازد؛ لازم نیست فیلدهای بالا را پر کنید.',
    'TU ESPACIO DE TRADUCCIÓN': 'فضای ترجمه شما', 'Conecta en cualquier idioma.': 'به هر زبانی ارتباط بگیرید.', 'Escribe, dicta o sube un audio y obtén tu traducción.': 'بنویسید، دیکته کنید یا فایل صوتی بارگذاری کنید و ترجمه بگیرید.', 'DOBLAJE CON TU VOZ': 'دوبله با صدای شما', 'Traduce un vídeo': 'ترجمه ویدیو', 'Graba un clip de hasta 10 segundos, selecciona el idioma de destino y genera el doblaje con tu voz. El origen se detecta automáticamente.': 'یک کلیپ حداکثر ۱۰ ثانیه‌ای ضبط کنید، زبان مقصد را انتخاب کنید و با صدای خود دوبله بسازید. زبان مبدأ خودکار تشخیص داده می‌شود.',
    'sync. labs · prueba gratis': 'sync. labs · آزمایش رایگان', 'Recuperar un trabajo ya creado': 'بازیابی کار موجود', 'Pega el ID del trabajo de la consola': 'شناسه کار را وارد کنید', 'Recuperar vídeo existente': 'بازیابی ویدیوی موجود', 'Solo consulta y descarga el resultado existente; no crea una generación nueva.': 'فقط نتیجه موجود را بررسی و دانلود می‌کند؛ نسل جدیدی نمی‌سازد.', 'Idioma de origen': 'زبان مبدأ', 'Idioma de destino': 'زبان مقصد', 'Detectar idioma': 'تشخیص زبان', '“Detectar idioma” viene seleccionado por defecto.': 'تشخیص خودکار زبان به‌صورت پیش‌فرض انتخاب شده است.',
    'Abriendo cámara…': 'در حال باز کردن دوربین…', '◉ Activar cámara': '◉ روشن کردن دوربین', '● Grabar (máx. 10 s)': '● ضبط (حداکثر ۱۰ ثانیه)', 'Pausado': 'مکث', '▶ Continuar': '▶ ادامه', 'Ⅱ Pausar': 'Ⅱ مکث', '■ Detener y usar vídeo': '■ توقف و استفاده از ویدیو', '＋ Seleccionar vídeo': '＋ انتخاب ویدیو', 'Vista previa de cámara': 'پیش‌نمایش دوربین', 'Vídeo original': 'ویدیوی اصلی', 'Grabación pausada': 'ضبط متوقف شد', 'Grabando desde cámara y micrófono': 'ضبط از دوربین و میکروفون', 'Vista previa lista. Pulsa Grabar cuando estés preparado.': 'پیش‌نمایش آماده است. هر زمان آماده بودید ضبط را بزنید.', 'Tu vídeo aparecerá aquí': 'ویدیوی شما اینجا نمایش داده می‌شود', 'Pulsa Grabar o Seleccionar vídeo': 'ضبط یا انتخاب ویدیو را بزنید', 'Quitar vídeo': 'حذف ویدیو', 'Vídeo traducido': 'ویدیوی ترجمه‌شده', 'El resultado aparecerá aquí': 'نتیجه اینجا نمایش داده می‌شود', 'Se genera al pulsar Traducir vídeo': 'با زدن ترجمه ویدیو ساخته می‌شود', 'Descargar vídeo traducido': 'دانلود ویدیوی ترجمه‌شده', 'Avance estimado:': 'پیشرفت تخمینی:', 'Transcurrido': 'گذشته', 'estimado restante': 'زمان باقی‌مانده تخمینی', 'Intentar otro vídeo': 'امتحان ویدیوی دیگر', 'Traducir vídeo →': 'ترجمه ویدیو →', 'Generando doblaje…': 'در حال ساخت دوبله…', 'Traducir de': 'ترجمه از', 'Intercambiar idiomas': 'جابه‌جایی زبان‌ها', 'Texto de origen': 'متن مبدأ', 'Limpiar': 'پاک کردن', 'Escribe o pega aquí el texto que quieres traducir…': 'متنی را که می‌خواهید ترجمه کنید بنویسید یا بچسبانید…', 'Detener': 'توقف', 'Dictar': 'دیکته', '＋ Subir audio': '＋ بارگذاری صدا', 'Quitar audio': 'حذف صدا', 'Traducción': 'ترجمه', 'Preparando tu traducción…': 'در حال آماده‌سازی ترجمه…', 'Traducción lista': 'ترجمه آماده است', 'Copiar': 'کپی', 'Tu traducción aparecerá aquí.': 'ترجمه شما اینجا نمایش داده می‌شود.', 'Texto y audio se envían a los proveedores configurados para procesarlos.': 'متن و صدا برای پردازش به سرویس‌های تنظیم‌شده ارسال می‌شوند.', 'Traduciendo audio…': 'در حال ترجمه صدا…', 'Traduciendo…': 'در حال ترجمه…', 'Traducir →': 'ترجمه →', 'Cerrar sesión': 'خروج', 'Cerrar': 'بستن'
  },
  uk: {
    'Inicio': 'Головна', 'Iniciar sesión': 'Увійти', 'Crear cuenta': 'Створити акаунт', 'COMUNICACIÓN SIN FRONTERAS': 'СПІЛКУВАННЯ БЕЗ КОРДОНІВ', 'Las palabras cambian.': 'Слова змінюються.', 'El significado nos une.': 'Значення об’єднує нас.',
    'Descubre una nueva manera de comunicarte con el mundo. Traduce textos, comprende expresiones y conecta con personas en diferentes idiomas de forma natural.': 'Відкрийте новий спосіб спілкування зі світом. Перекладайте тексти, розумійте вислови й природно спілкуйтеся різними мовами.', 'Comenzar ahora': 'Почати зараз', 'Ya tengo una cuenta': 'У мене вже є акаунт', 'Traducción natural': 'Природний переклад', 'Múltiples idiomas': 'Багато мов', 'Traducción por voz': 'Голосовий переклад', 'TRADUCCIÓN INTELIGENTE': 'РОЗУМНИЙ ПЕРЕКЛАД', 'Español': 'Іспанська', 'Francés': 'Французька', 'Las palabras conectan el mundo.': 'Слова об’єднують світ.', 'Un mundo, muchas maneras de hablar.': 'Один світ, багато способів говорити.',
    'Volver al inicio': 'На головну', 'Acceso o registro': 'Вхід або реєстрація', 'Bienvenido de nuevo': 'З поверненням', 'Inicia sesión con tu correo o continúa con Google.': 'Увійдіть за допомогою електронної пошти або продовжте з Google.', 'Correo electrónico': 'Електронна пошта', 'Contraseña': 'Пароль', 'Tu contraseña': 'Ваш пароль', 'El correo es obligatorio.': 'Електронна пошта обов’язкова.', 'Escribe un correo válido.': 'Введіть дійсну адресу електронної пошти.', 'La contraseña es obligatoria.': 'Пароль обов’язковий.', 'Recordar sesión': 'Запам’ятати мене', 'Iniciando sesión…': 'Вхід…', 'Crea tu cuenta': 'Створіть акаунт', 'Regístrate con tus datos o utiliza Google directamente.': 'Зареєструйтеся або продовжте безпосередньо з Google.', 'Nombre': 'Ім’я', 'Tu nombre': 'Ваше ім’я', 'El nombre es obligatorio.': 'Ім’я обов’язкове.', 'Escribe al menos 2 caracteres.': 'Введіть щонайменше 2 символи.', 'Mínimo 8 caracteres': 'Щонайменше 8 символів', 'Debe tener al menos 8 caracteres.': 'Має бути щонайменше 8 символів.', 'Confirmar contraseña': 'Підтвердити пароль', 'Repite tu contraseña': 'Введіть пароль ще раз', 'Confirma tu contraseña.': 'Підтвердьте пароль.', 'Creando cuenta…': 'Створення акаунта…', 'o': 'або', 'Conectando…': 'Підключення…', 'Continuar con Google': 'Продовжити з Google', 'Google inicia sesión o crea tu cuenta directamente; no necesitas llenar los campos de arriba.': 'Google увійде або створить акаунт; заповнювати поля вище не потрібно.',
    'TU ESPACIO DE TRADUCCIÓN': 'ВАШ ПРОСТІР ПЕРЕКЛАДУ', 'Conecta en cualquier idioma.': 'Спілкуйтеся будь-якою мовою.', 'Escribe, dicta o sube un audio y obtén tu traducción.': 'Введіть текст, надиктуйте або завантажте аудіо, щоб отримати переклад.', 'DOBLAJE CON TU VOZ': 'ДУБЛЯЖ ВАШИМ ГОЛОСОМ', 'Traduce un vídeo': 'Перекласти відео', 'Graba un clip de hasta 10 segundos, selecciona el idioma de destino y genera el doblaje con tu voz. El origen se detecta automáticamente.': 'Запишіть ролик до 10 секунд, виберіть мову перекладу та створіть дубляж своїм голосом. Мову оригіналу буде визначено автоматично.', 'sync. labs · prueba gratis': 'sync. labs · безкоштовна проба', 'Recuperar un trabajo ya creado': 'Відновити наявне завдання', 'Pega el ID del trabajo de la consola': 'Вставте ID завдання', 'Recuperar vídeo existente': 'Відновити наявне відео', 'Solo consulta y descarga el resultado existente; no crea una generación nueva.': 'Лише перевіряє та завантажує наявний результат; нове завдання не створюється.', 'Idioma de origen': 'Мова оригіналу', 'Idioma de destino': 'Мова перекладу', 'Detectar idioma': 'Визначити мову', '“Detectar idioma” viene seleccionado por defecto.': 'Автоматичне визначення мови вибране за замовчуванням.',
    'Abriendo cámara…': 'Відкриття камери…', '◉ Activar cámara': '◉ Увімкнути камеру', '● Grabar (máx. 10 s)': '● Запис (до 10 с)', 'Pausado': 'Призупинено', '▶ Continuar': '▶ Продовжити', 'Ⅱ Pausar': 'Ⅱ Пауза', '■ Detener y usar vídeo': '■ Зупинити й використати відео', '＋ Seleccionar vídeo': '＋ Вибрати відео', 'Vista previa de cámara': 'Попередній перегляд камери', 'Vídeo original': 'Оригінальне відео', 'Grabación pausada': 'Запис призупинено', 'Grabando desde cámara y micrófono': 'Запис із камери та мікрофона', 'Vista previa lista. Pulsa Grabar cuando estés preparado.': 'Перегляд готовий. Натисніть «Запис», коли будете готові.', 'Tu vídeo aparecerá aquí': 'Ваше відео з’явиться тут', 'Pulsa Grabar o Seleccionar vídeo': 'Натисніть «Запис» або виберіть відео', 'Quitar vídeo': 'Видалити відео', 'Vídeo traducido': 'Перекладене відео', 'El resultado aparecerá aquí': 'Результат з’явиться тут', 'Se genera al pulsar Traducir vídeo': 'Створюється після натискання «Перекласти відео»', 'Descargar vídeo traducido': 'Завантажити перекладене відео', 'Avance estimado:': 'Орієнтовний поступ:', 'Transcurrido': 'Минуло', 'estimado restante': 'орієнтовно залишилося', 'Intentar otro vídeo': 'Спробувати інше відео', 'Traducir vídeo →': 'Перекласти відео →', 'Generando doblaje…': 'Створення дубляжу…', 'Traducir de': 'Перекладати з', 'Intercambiar idiomas': 'Поміняти мови місцями', 'Texto de origen': 'Вихідний текст', 'Limpiar': 'Очистити', 'Escribe o pega aquí el texto que quieres traducir…': 'Введіть або вставте текст для перекладу…', 'Detener': 'Зупинити', 'Dictar': 'Диктувати', '＋ Subir audio': '＋ Завантажити аудіо', 'Quitar audio': 'Видалити аудіо', 'Traducción': 'Переклад', 'Preparando tu traducción…': 'Підготовка перекладу…', 'Traducción lista': 'Переклад готовий', 'Copiar': 'Копіювати', 'Tu traducción aparecerá aquí.': 'Ваш переклад з’явиться тут.', 'Texto y audio se envían a los proveedores configurados para procesarlos.': 'Текст і аудіо надсилаються налаштованим сервісам для обробки.', 'Traduciendo audio…': 'Переклад аудіо…', 'Traduciendo…': 'Переклад…', 'Traducir →': 'Перекласти →', 'Cerrar sesión': 'Вийти', 'Cerrar': 'Закрити'
  },
  ar: {
    'Inicio': 'الرئيسية', 'Iniciar sesión': 'تسجيل الدخول', 'Crear cuenta': 'إنشاء حساب', 'COMUNICACIÓN SIN FRONTERAS': 'تواصل بلا حدود', 'Las palabras cambian.': 'الكلمات تتغير.', 'El significado nos une.': 'المعنى يجمعنا.',
    'Descubre una nueva manera de comunicarte con el mundo. Traduce textos, comprende expresiones y conecta con personas en diferentes idiomas de forma natural.': 'اكتشف طريقة جديدة للتواصل مع العالم. ترجم النصوص وافهم التعبيرات وتواصل طبيعيًا مع أشخاص بلغات مختلفة.', 'Comenzar ahora': 'ابدأ الآن', 'Ya tengo una cuenta': 'لدي حساب بالفعل', 'Traducción natural': 'ترجمة طبيعية', 'Múltiples idiomas': 'لغات متعددة', 'Traducción por voz': 'ترجمة صوتية', 'TRADUCCIÓN INTELIGENTE': 'ترجمة ذكية', 'Español': 'الإسبانية', 'Francés': 'الفرنسية', 'Las palabras conectan el mundo.': 'الكلمات تربط العالم.', 'Un mundo, muchas maneras de hablar.': 'عالم واحد وطرق كثيرة للتحدث.',
    'Volver al inicio': 'العودة للرئيسية', 'Acceso o registro': 'تسجيل الدخول أو إنشاء حساب', 'Bienvenido de nuevo': 'مرحبًا بعودتك', 'Inicia sesión con tu correo o continúa con Google.': 'سجّل الدخول ببريدك الإلكتروني أو تابع باستخدام Google.', 'Correo electrónico': 'البريد الإلكتروني', 'Contraseña': 'كلمة المرور', 'Tu contraseña': 'كلمة المرور', 'El correo es obligatorio.': 'البريد الإلكتروني مطلوب.', 'Escribe un correo válido.': 'أدخل بريدًا إلكترونيًا صالحًا.', 'La contraseña es obligatoria.': 'كلمة المرور مطلوبة.', 'Recordar sesión': 'تذكّرني', 'Iniciando sesión…': 'جارٍ تسجيل الدخول…', 'Crea tu cuenta': 'أنشئ حسابك', 'Regístrate con tus datos o utiliza Google directamente.': 'سجّل بياناتك أو تابع مباشرة باستخدام Google.', 'Nombre': 'الاسم', 'Tu nombre': 'اسمك', 'El nombre es obligatorio.': 'الاسم مطلوب.', 'Escribe al menos 2 caracteres.': 'أدخل حرفين على الأقل.', 'Mínimo 8 caracteres': '8 أحرف على الأقل', 'Debe tener al menos 8 caracteres.': 'يجب ألا يقل عن 8 أحرف.', 'Confirmar contraseña': 'تأكيد كلمة المرور', 'Repite tu contraseña': 'أعد إدخال كلمة المرور', 'Confirma tu contraseña.': 'أكّد كلمة المرور.', 'Creando cuenta…': 'جارٍ إنشاء الحساب…', 'o': 'أو', 'Conectando…': 'جارٍ الاتصال…', 'Continuar con Google': 'المتابعة باستخدام Google', 'Google inicia sesión o crea tu cuenta directamente; no necesitas llenar los campos de arriba.': 'يسجّل Google دخولك أو ينشئ حسابك؛ لا حاجة لملء الحقول أعلاه.',
    'TU ESPACIO DE TRADUCCIÓN': 'مساحة الترجمة الخاصة بك', 'Conecta en cualquier idioma.': 'تواصل بأي لغة.', 'Escribe, dicta o sube un audio y obtén tu traducción.': 'اكتب أو أمِلِ أو ارفع ملفًا صوتيًا للحصول على الترجمة.', 'DOBLAJE CON TU VOZ': 'دبلجة بصوتك', 'Traduce un vídeo': 'ترجمة فيديو', 'Graba un clip de hasta 10 segundos, selecciona el idioma de destino y genera el doblaje con tu voz. El origen se detecta automáticamente.': 'سجّل مقطعًا حتى 10 ثوانٍ، واختر اللغة المستهدفة، وأنشئ دبلجة بصوتك. تُكتشف اللغة الأصلية تلقائيًا.', 'sync. labs · prueba gratis': 'sync. labs · تجربة مجانية', 'Recuperar un trabajo ya creado': 'استعادة مهمة موجودة', 'Pega el ID del trabajo de la consola': 'ألصق معرّف المهمة', 'Recuperar vídeo existente': 'استعادة الفيديو الموجود', 'Solo consulta y descarga el resultado existente; no crea una generación nueva.': 'يعرض النتيجة الموجودة وينزّلها فقط؛ لا ينشئ عملية جديدة.', 'Idioma de origen': 'لغة المصدر', 'Idioma de destino': 'اللغة المستهدفة', 'Detectar idioma': 'اكتشاف اللغة', '“Detectar idioma” viene seleccionado por defecto.': 'يُحدّد اكتشاف اللغة تلقائيًا بشكل افتراضي.',
    'Abriendo cámara…': 'جارٍ فتح الكاميرا…', '◉ Activar cámara': '◉ تشغيل الكاميرا', '● Grabar (máx. 10 s)': '● تسجيل (10 ثوانٍ كحد أقصى)', 'Pausado': 'متوقف مؤقتًا', '▶ Continuar': '▶ متابعة', 'Ⅱ Pausar': 'Ⅱ إيقاف مؤقت', '■ Detener y usar vídeo': '■ إيقاف واستخدام الفيديو', '＋ Seleccionar vídeo': '＋ اختيار فيديو', 'Vista previa de cámara': 'معاينة الكاميرا', 'Vídeo original': 'الفيديو الأصلي', 'Grabación pausada': 'التسجيل متوقف مؤقتًا', 'Grabando desde cámara y micrófono': 'التسجيل بالكاميرا والميكروفون', 'Vista previa lista. Pulsa Grabar cuando estés preparado.': 'المعاينة جاهزة. اضغط تسجيل عندما تكون مستعدًا.', 'Tu vídeo aparecerá aquí': 'سيظهر الفيديو هنا', 'Pulsa Grabar o Seleccionar vídeo': 'اضغط تسجيل أو اختر فيديو', 'Quitar vídeo': 'إزالة الفيديو', 'Vídeo traducido': 'الفيديو المترجم', 'El resultado aparecerá aquí': 'ستظهر النتيجة هنا', 'Se genera al pulsar Traducir vídeo': 'يُنشأ عند الضغط على ترجمة الفيديو', 'Descargar vídeo traducido': 'تنزيل الفيديو المترجم', 'Avance estimado:': 'التقدم المقدّر:', 'Transcurrido': 'المنقضي', 'estimado restante': 'المتبقي المقدّر', 'Intentar otro vídeo': 'جرّب فيديو آخر', 'Traducir vídeo →': 'ترجمة الفيديو →', 'Generando doblaje…': 'جارٍ إنشاء الدبلجة…', 'Traducir de': 'الترجمة من', 'Intercambiar idiomas': 'تبديل اللغات', 'Texto de origen': 'النص الأصلي', 'Limpiar': 'مسح', 'Escribe o pega aquí el texto que quieres traducir…': 'اكتب أو ألصق النص الذي تريد ترجمته هنا…', 'Detener': 'إيقاف', 'Dictar': 'إملاء', '＋ Subir audio': '＋ رفع صوت', 'Quitar audio': 'إزالة الصوت', 'Traducción': 'الترجمة', 'Preparando tu traducción…': 'جارٍ تجهيز الترجمة…', 'Traducción lista': 'الترجمة جاهزة', 'Copiar': 'نسخ', 'Tu traducción aparecerá aquí.': 'ستظهر الترجمة هنا.', 'Texto y audio se envían a los proveedores configurados para procesarlos.': 'يُرسل النص والصوت إلى الخدمات المضبوطة لمعالجتهما.', 'Traduciendo audio…': 'جارٍ ترجمة الصوت…', 'Traduciendo…': 'جارٍ الترجمة…', 'Traducir →': 'ترجمة →', 'Cerrar sesión': 'تسجيل الخروج', 'Cerrar': 'إغلاق'
  },
  ja: {
    'Inicio': 'ホーム', 'Iniciar sesión': 'ログイン', 'Crear cuenta': 'アカウントを作成', 'COMUNICACIÓN SIN FRONTERAS': '国境を越えたコミュニケーション', 'Las palabras cambian.': '言葉は変わる。', 'El significado nos une.': '意味が私たちをつなぐ。',
    'Descubre una nueva manera de comunicarte con el mundo. Traduce textos, comprende expresiones y conecta con personas en diferentes idiomas de forma natural.': '世界とつながる新しい方法を見つけましょう。文章を翻訳し、表現を理解して、さまざまな言語で自然に人々とつながれます。', 'Comenzar ahora': '今すぐ始める', 'Ya tengo una cuenta': 'すでにアカウントを持っています', 'Traducción natural': '自然な翻訳', 'Múltiples idiomas': '多言語対応', 'Traducción por voz': '音声翻訳', 'TRADUCCIÓN INTELIGENTE': 'スマート翻訳', 'Español': 'スペイン語', 'Francés': 'フランス語', 'Las palabras conectan el mundo.': '言葉が世界をつなぐ。', 'Un mundo, muchas maneras de hablar.': 'ひとつの世界、さまざまな話し方。',
    'Volver al inicio': 'ホームに戻る', 'Acceso o registro': 'ログインまたは登録', 'Bienvenido de nuevo': 'おかえりなさい', 'Inicia sesión con tu correo o continúa con Google.': 'メールアドレスでログインするか、Googleで続行してください。', 'Correo electrónico': 'メールアドレス', 'Contraseña': 'パスワード', 'Tu contraseña': 'パスワード', 'El correo es obligatorio.': 'メールアドレスは必須です。', 'Escribe un correo válido.': '有効なメールアドレスを入力してください。', 'La contraseña es obligatoria.': 'パスワードは必須です。', 'Recordar sesión': 'ログイン状態を保持', 'Iniciando sesión…': 'ログイン中…', 'Crea tu cuenta': 'アカウントを作成', 'Regístrate con tus datos o utiliza Google directamente.': '情報を入力して登録するか、Googleで続行してください。', 'Nombre': '名前', 'Tu nombre': 'お名前', 'El nombre es obligatorio.': '名前は必須です。', 'Escribe al menos 2 caracteres.': '2文字以上入力してください。', 'Mínimo 8 caracteres': '8文字以上', 'Debe tener al menos 8 caracteres.': '8文字以上で入力してください。', 'Confirmar contraseña': 'パスワードを確認', 'Repite tu contraseña': 'パスワードをもう一度入力', 'Confirma tu contraseña.': 'パスワードを確認してください。', 'Creando cuenta…': 'アカウント作成中…', 'o': 'または', 'Conectando…': '接続中…', 'Continuar con Google': 'Googleで続行', 'Google inicia sesión o crea tu cuenta directamente; no necesitas llenar los campos de arriba.': 'Googleでログインまたはアカウントを作成できます。上の項目を入力する必要はありません。',
    'TU ESPACIO DE TRADUCCIÓN': '翻訳スペース', 'Conecta en cualquier idioma.': 'どんな言語でもつながる。', 'Escribe, dicta o sube un audio y obtén tu traducción.': '入力、音声入力、または音声ファイルのアップロードで翻訳できます。', 'DOBLAJE CON TU VOZ': 'あなたの声で吹き替え', 'Traduce un vídeo': '動画を翻訳', 'Graba un clip de hasta 10 segundos, selecciona el idioma de destino y genera el doblaje con tu voz. El origen se detecta automáticamente.': '10秒以内の動画を録画し、翻訳先を選んで自分の声で吹き替えます。元の言語は自動検出されます。', 'sync. labs · prueba gratis': 'sync. labs · 無料トライアル', 'Recuperar un trabajo ya creado': '既存のジョブを復元', 'Pega el ID del trabajo de la consola': 'コンソールのジョブIDを貼り付け', 'Recuperar vídeo existente': '既存の動画を復元', 'Solo consulta y descarga el resultado existente; no crea una generación nueva.': '既存の結果を確認してダウンロードします。新しい生成は行いません。', 'Idioma de origen': '元の言語', 'Idioma de destino': '翻訳先の言語', 'Detectar idioma': '言語を検出', '“Detectar idioma” viene seleccionado por defecto.': '言語の自動検出が初期設定です。',
    'Abriendo cámara…': 'カメラを起動中…', '◉ Activar cámara': '◉ カメラをオン', '● Grabar (máx. 10 s)': '● 録画（最大10秒）', 'Pausado': '一時停止中', '▶ Continuar': '▶ 再開', 'Ⅱ Pausar': 'Ⅱ 一時停止', '■ Detener y usar vídeo': '■ 停止して動画を使用', '＋ Seleccionar vídeo': '＋ 動画を選択', 'Vista previa de cámara': 'カメラプレビュー', 'Vídeo original': '元の動画', 'Grabación pausada': '録画を一時停止中', 'Grabando desde cámara y micrófono': 'カメラとマイクで録画中', 'Vista previa lista. Pulsa Grabar cuando estés preparado.': 'プレビューの準備ができました。準備ができたら録画を押してください。', 'Tu vídeo aparecerá aquí': '動画がここに表示されます', 'Pulsa Grabar o Seleccionar vídeo': '録画または動画を選択してください', 'Quitar vídeo': '動画を削除', 'Vídeo traducido': '翻訳後の動画', 'El resultado aparecerá aquí': '結果がここに表示されます', 'Se genera al pulsar Traducir vídeo': '「動画を翻訳」を押すと生成されます', 'Descargar vídeo traducido': '翻訳後の動画をダウンロード', 'Avance estimado:': '進行状況（推定）：', 'Transcurrido': '経過', 'estimado restante': '残り時間（推定）', 'Intentar otro vídeo': '別の動画を試す', 'Traducir vídeo →': '動画を翻訳 →', 'Generando doblaje…': '吹き替えを作成中…', 'Traducir de': '翻訳元', 'Intercambiar idiomas': '言語を入れ替え', 'Texto de origen': '原文', 'Limpiar': 'クリア', 'Escribe o pega aquí el texto que quieres traducir…': '翻訳する文章を入力または貼り付けてください…', 'Detener': '停止', 'Dictar': '音声入力', '＋ Subir audio': '＋ 音声をアップロード', 'Quitar audio': '音声を削除', 'Traducción': '翻訳', 'Preparando tu traducción…': '翻訳を準備中…', 'Traducción lista': '翻訳完了', 'Copiar': 'コピー', 'Tu traducción aparecerá aquí.': '翻訳がここに表示されます。', 'Texto y audio se envían a los proveedores configurados para procesarlos.': 'テキストと音声は処理のため設定済みサービスに送信されます。', 'Traduciendo audio…': '音声を翻訳中…', 'Traduciendo…': '翻訳中…', 'Traducir →': '翻訳 →', 'Cerrar sesión': 'ログアウト', 'Cerrar': '閉じる'
  }
};

const extraMessages: Record<AppLocale, Record<string, string>> = {
  es: {},
  en: {
    'Comprobando la sesión con el servidor…': 'Checking your session with the server…',
    'La sesión ya no es válida. Inicia sesión de nuevo.': 'Your session is no longer valid. Sign in again.',
    'El backend rechazó el token al comprobar la sesión. Inicia sesión de nuevo.': 'The backend rejected the token while checking the session. Sign in again.',
    'No se pudo comprobar la sesión con el backend. Se cerró la sesión local; revisa que Spring Boot esté activo.': 'The backend could not verify the session. The local session was cleared; check that Spring Boot is running.',
    'La sesión se cerró tras 6 minutos sin actividad. Inicia sesión para continuar.': 'Your session ended after 6 minutes of inactivity. Sign in to continue.',
    'El backend no está disponible o la sesión venció. Inicia sesión de nuevo cuando el servidor esté encendido.': 'The backend is unavailable or your session expired. Sign in again when the server is running.',
    'La sesión guardada no coincide con la cuenta del servidor. Inicia sesión de nuevo.': 'The saved session does not match the server account. Sign in again.',
    'Idioma de la interfaz': 'Interface language', 'restantes': 'remaining', 'A': 'To', 'Máximo 10 s · quedan': '10 s max ·',
  },
  fr: {
    'Comprobando la sesión con el servidor…': 'Vérification de la session auprès du serveur…',
    'La sesión ya no es válida. Inicia sesión de nuevo.': 'Votre session n’est plus valide. Reconnectez-vous.',
    'El backend rechazó el token al comprobar la sesión. Inicia sesión de nuevo.': 'Le serveur a rejeté le jeton lors de la vérification. Reconnectez-vous.',
    'No se pudo comprobar la sesión con el backend. Se cerró la sesión local; revisa que Spring Boot esté activo.': 'Le serveur n’a pas pu vérifier la session. La session locale a été effacée ; vérifiez que Spring Boot est démarré.',
    'La sesión se cerró tras 6 minutos sin actividad. Inicia sesión para continuar.': 'Votre session a expiré après 6 minutes d’inactivité. Reconnectez-vous pour continuer.',
    'El backend no está disponible o la sesión venció. Inicia sesión de nuevo cuando el servidor esté encendido.': 'Le serveur est indisponible ou votre session a expiré. Reconnectez-vous lorsque le serveur fonctionne.',
    'La sesión guardada no coincide con la cuenta del servidor. Inicia sesión de nuevo.': 'La session enregistrée ne correspond pas au compte du serveur. Reconnectez-vous.',
    'Idioma de la interfaz': 'Langue de l’interface', 'restantes': 'restantes', 'A': 'Vers', 'Máximo 10 s · quedan': '10 s max · restantes',
  },
  it: {
    'Comprobando la sesión con el servidor…': 'Verifica della sessione con il server…',
    'La sesión ya no es válida. Inicia sesión de nuevo.': 'La sessione non è più valida. Accedi di nuovo.',
    'El backend rechazó el token al comprobar la sesión. Inicia sesión de nuevo.': 'Il server ha rifiutato il token durante la verifica. Accedi di nuovo.',
    'No se pudo comprobar la sesión con el backend. Se cerró la sesión local; revisa que Spring Boot esté activo.': 'Il server non ha potuto verificare la sessione. La sessione locale è stata cancellata; verifica che Spring Boot sia attivo.',
    'La sesión se cerró tras 6 minutos sin actividad. Inicia sesión para continuar.': 'La sessione è terminata dopo 6 minuti di inattività. Accedi per continuare.',
    'El backend no está disponible o la sesión venció. Inicia sesión de nuevo cuando el servidor esté encendido.': 'Il server non è disponibile o la sessione è scaduta. Accedi di nuovo quando il server è attivo.',
    'La sesión guardada no coincide con la cuenta del servidor. Inicia sesión de nuevo.': 'La sessione salvata non corrisponde all’account del server. Accedi di nuovo.',
    'Idioma de la interfaz': 'Lingua dell’interfaccia', 'restantes': 'rimanenti', 'A': 'A', 'Máximo 10 s · quedan': 'Max 10 s · restano',
  },
  fa: {
    'Comprobando la sesión con el servidor…': 'در حال بررسی نشست با سرور…',
    'La sesión ya no es válida. Inicia sesión de nuevo.': 'نشست شما معتبر نیست. دوباره وارد شوید.',
    'El backend rechazó el token al comprobar la sesión. Inicia sesión de nuevo.': 'سرور هنگام بررسی، توکن را رد کرد. دوباره وارد شوید.',
    'No se pudo comprobar la sesión con el backend. Se cerró la sesión local; revisa que Spring Boot esté activo.': 'سرور نتوانست نشست را بررسی کند. نشست محلی پاک شد؛ فعال بودن Spring Boot را بررسی کنید.',
    'La sesión se cerró tras 6 minutos sin actividad. Inicia sesión para continuar.': 'نشست پس از ۶ دقیقه بی‌فعالیتی پایان یافت. برای ادامه وارد شوید.',
    'El backend no está disponible o la sesión venció. Inicia sesión de nuevo cuando el servidor esté encendido.': 'سرور در دسترس نیست یا نشست منقضی شده است. پس از روشن شدن سرور دوباره وارد شوید.',
    'La sesión guardada no coincide con la cuenta del servidor. Inicia sesión de nuevo.': 'نشست ذخیره‌شده با حساب سرور مطابقت ندارد. دوباره وارد شوید.',
    'Idioma de la interfaz': 'زبان رابط', 'restantes': 'باقی‌مانده', 'A': 'به', 'Máximo 10 s · quedan': 'حداکثر ۱۰ ثانیه · باقی‌مانده',
  },
  uk: {
    'Comprobando la sesión con el servidor…': 'Перевіряємо сеанс на сервері…',
    'La sesión ya no es válida. Inicia sesión de nuevo.': 'Сеанс більше не дійсний. Увійдіть знову.',
    'El backend rechazó el token al comprobar la sesión. Inicia sesión de nuevo.': 'Сервер відхилив токен під час перевірки. Увійдіть знову.',
    'No se pudo comprobar la sesión con el backend. Se cerró la sesión local; revisa que Spring Boot esté activo.': 'Сервер не зміг перевірити сеанс. Локальний сеанс очищено; перевірте, чи запущено Spring Boot.',
    'La sesión se cerró tras 6 minutos sin actividad. Inicia sesión para continuar.': 'Сеанс завершився після 6 хвилин бездіяльності. Увійдіть, щоб продовжити.',
    'El backend no está disponible o la sesión venció. Inicia sesión de nuevo cuando el servidor esté encendido.': 'Сервер недоступний або термін сеансу минув. Увійдіть знову, коли сервер працюватиме.',
    'La sesión guardada no coincide con la cuenta del servidor. Inicia sesión de nuevo.': 'Збережений сеанс не відповідає обліковому запису сервера. Увійдіть знову.',
    'Idioma de la interfaz': 'Мова інтерфейсу', 'restantes': 'залишилося', 'A': 'На', 'Máximo 10 s · quedan': 'Макс. 10 с · залишилося',
  },
  ar: {
    'Comprobando la sesión con el servidor…': 'جارٍ التحقق من الجلسة مع الخادم…',
    'La sesión ya no es válida. Inicia sesión de nuevo.': 'انتهت صلاحية الجلسة. سجّل الدخول مجددًا.',
    'El backend rechazó el token al comprobar la sesión. Inicia sesión de nuevo.': 'رفض الخادم الرمز أثناء التحقق. سجّل الدخول مجددًا.',
    'No se pudo comprobar la sesión con el backend. Se cerró la sesión local; revisa que Spring Boot esté activo.': 'تعذّر على الخادم التحقق من الجلسة. مُسحت الجلسة المحلية؛ تحقق من تشغيل Spring Boot.',
    'La sesión se cerró tras 6 minutos sin actividad. Inicia sesión para continuar.': 'انتهت الجلسة بعد ٦ دقائق من عدم النشاط. سجّل الدخول للمتابعة.',
    'El backend no está disponible o la sesión venció. Inicia sesión de nuevo cuando el servidor esté encendido.': 'الخادم غير متاح أو انتهت الجلسة. سجّل الدخول مجددًا عند تشغيل الخادم.',
    'La sesión guardada no coincide con la cuenta del servidor. Inicia sesión de nuevo.': 'الجلسة المحفوظة لا تطابق حساب الخادم. سجّل الدخول مجددًا.',
    'Idioma de la interfaz': 'لغة الواجهة', 'restantes': 'متبقية', 'A': 'إلى', 'Máximo 10 s · quedan': '١٠ ثوانٍ كحد أقصى · المتبقي',
  },
  ja: {
    'Comprobando la sesión con el servidor…': 'サーバーでセッションを確認しています…',
    'La sesión ya no es válida. Inicia sesión de nuevo.': 'セッションが無効です。もう一度ログインしてください。',
    'El backend rechazó el token al comprobar la sesión. Inicia sesión de nuevo.': 'セッション確認時にサーバーがトークンを拒否しました。再ログインしてください。',
    'No se pudo comprobar la sesión con el backend. Se cerró la sesión local; revisa que Spring Boot esté activo.': 'サーバーでセッションを確認できませんでした。ローカルセッションを削除しました。Spring Bootが起動しているか確認してください。',
    'La sesión se cerró tras 6 minutos sin actividad. Inicia sesión para continuar.': '6分間操作がなかったためセッションを終了しました。続行するにはログインしてください。',
    'El backend no está disponible o la sesión venció. Inicia sesión de nuevo cuando el servidor esté encendido.': 'サーバーに接続できないか、セッションの期限が切れました。サーバー起動後にログインしてください。',
    'La sesión guardada no coincide con la cuenta del servidor. Inicia sesión de nuevo.': '保存されたセッションがサーバーのアカウントと一致しません。再ログインしてください。',
    'Idioma de la interfaz': '表示言語', 'restantes': '残り', 'A': '翻訳先', 'Máximo 10 s · quedan': '最大10秒 · 残り',
  },
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly locale = signal<AppLocale>(this.initialLocale());
  readonly options: ReadonlyArray<{ code: AppLocale; label: string }> = [
    { code: 'es', label: 'Español' }, { code: 'fr', label: 'Français' }, { code: 'en', label: 'English' },
    { code: 'it', label: 'Italiano' }, { code: 'fa', label: 'فارسی' }, { code: 'uk', label: 'Українська' },
    { code: 'ar', label: 'العربية' }, { code: 'ja', label: '日本語' },
  ];

  constructor() { this.applyDocumentLanguage(this.locale()); }

  setLocale(locale: AppLocale): void {
    localStorage.setItem('linguaflow_locale', locale);
    this.locale.set(locale);
    this.applyDocumentLanguage(locale);
  }

  text(source: string): string {
    const locale = this.locale();
    return locale === 'es' ? source : dictionaries[locale]?.[source] ?? extraMessages[locale]?.[source] ?? source;
  }

  languageName(code: string): string {
    const names: Record<AppLocale, Record<string, string>> = {
      es: { auto: 'Detectar idioma', es: 'Español', en: 'Inglés', fr: 'Francés', de: 'Alemán', it: 'Italiano', pt: 'Portugués', ja: 'Japonés', zh: 'Chino', ar: 'Árabe', fa: 'Persa', uk: 'Ucraniano' },
      en: { auto: 'Detect language', es: 'Spanish', en: 'English', fr: 'French', de: 'German', it: 'Italian', pt: 'Portuguese', ja: 'Japanese', zh: 'Chinese', ar: 'Arabic', fa: 'Persian', uk: 'Ukrainian' },
      fr: { auto: 'Détecter la langue', es: 'Espagnol', en: 'Anglais', fr: 'Français', de: 'Allemand', it: 'Italien', pt: 'Portugais', ja: 'Japonais', zh: 'Chinois', ar: 'Arabe', fa: 'Persan', uk: 'Ukrainien' },
      it: { auto: 'Rileva lingua', es: 'Spagnolo', en: 'Inglese', fr: 'Francese', de: 'Tedesco', it: 'Italiano', pt: 'Portoghese', ja: 'Giapponese', zh: 'Cinese', ar: 'Arabo', fa: 'Persiano', uk: 'Ucraino' },
      fa: { auto: 'تشخیص زبان', es: 'اسپانیایی', en: 'انگلیسی', fr: 'فرانسوی', de: 'آلمانی', it: 'ایتالیایی', pt: 'پرتغالی', ja: 'ژاپنی', zh: 'چینی', ar: 'عربی', fa: 'فارسی', uk: 'اوکراینی' },
      uk: { auto: 'Визначити мову', es: 'Іспанська', en: 'Англійська', fr: 'Французька', de: 'Німецька', it: 'Італійська', pt: 'Португальська', ja: 'Японська', zh: 'Китайська', ar: 'Арабська', fa: 'Перська', uk: 'Українська' },
      ar: { auto: 'اكتشاف اللغة', es: 'الإسبانية', en: 'الإنجليزية', fr: 'الفرنسية', de: 'الألمانية', it: 'الإيطالية', pt: 'البرتغالية', ja: 'اليابانية', zh: 'الصينية', ar: 'العربية', fa: 'الفارسية', uk: 'الأوكرانية' },
      ja: { auto: '言語を検出', es: 'スペイン語', en: '英語', fr: 'フランス語', de: 'ドイツ語', it: 'イタリア語', pt: 'ポルトガル語', ja: '日本語', zh: '中国語', ar: 'アラビア語', fa: 'ペルシャ語', uk: 'ウクライナ語' },
    };
    return names[this.locale()][code] ?? code;
  }

  private initialLocale(): AppLocale {
    const saved = localStorage.getItem('linguaflow_locale') as AppLocale | null;
    const supported: AppLocale[] = ['es', 'fr', 'en', 'it', 'fa', 'uk', 'ar', 'ja'];
    if (saved && supported.includes(saved)) return saved;
    const device = (navigator.language || 'es').toLowerCase().split('-')[0] as AppLocale;
    return supported.includes(device) ? device : 'es';
  }

  private applyDocumentLanguage(locale: AppLocale): void {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'fa' || locale === 'ar' ? 'rtl' : 'ltr';
  }
}
