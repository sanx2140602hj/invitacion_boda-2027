const WHATSAPP_NUMERO = '522382372091';
const DURACION_ALERTA_SI_MS = 6000;

/* ---- 0. APERTURA DE SOBRE + DESTELLO BLANCO (1.5s) -------- */
const sobreInicial = document.getElementById('envelope-overlay');
const destello = document.getElementById('flash-overlay');

const TIEMPOS_APERTURA = {
  giroSolapa: 850,
  tarjetaSale: 1350,
  iniciarDestello: 1900,
  revelarPortada: 2350
};

function revelarSeccionesVisibles() {
  document.querySelectorAll('.reveal').forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      el.classList.add('in');
    }
  });
}

if (sobreInicial) {
  sobreInicial.addEventListener('click', () => {
    if (sobreInicial.dataset.opened === 'true') return;
    sobreInicial.dataset.opened = 'true';

    sobreInicial.classList.add('is-drawing');

    setTimeout(() => sobreInicial.classList.add('is-opening'), TIEMPOS_APERTURA.giroSolapa);
    setTimeout(() => sobreInicial.classList.add('is-card-out'), TIEMPOS_APERTURA.tarjetaSale);

    setTimeout(() => {
      if (destello) destello.classList.add('is-flashing');
    }, TIEMPOS_APERTURA.iniciarDestello);

    setTimeout(() => {
      document.body.classList.remove('envelope-locked');
      sobreInicial.classList.add('is-hidden');
      window.scrollTo({ top: 0, behavior: 'instant' });
      revelarSeccionesVisibles();
    }, TIEMPOS_APERTURA.revelarPortada);
  }, { once: true });
}

/* ---- 1. APARICIÓN DE SECCIONES AL HACER SCROLL ------------- */
const porRevelar = document.querySelectorAll('.reveal:not(.in)');

if ('IntersectionObserver' in window) {
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('in');
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });

  porRevelar.forEach((el) => observador.observe(el));
} else {
  porRevelar.forEach((el) => el.classList.add('in'));
}

window.addEventListener('scroll', revelarSeccionesVisibles, { passive: true });

/* ---- 2. CUENTA REGRESIVA (hora del centro de México) ------- */
const FECHA_BODA = new Date('2027-08-21T14:00:00-06:00').getTime();

function actualizarCuenta() {
  const resta = Math.max(0, FECHA_BODA - Date.now());
  const valores = {
    'cd-d': Math.floor(resta / 86400000),
    'cd-h': Math.floor(resta / 3600000) % 24,
    'cd-m': Math.floor(resta / 60000) % 60,
    'cd-s': Math.floor(resta / 1000) % 60
  };
  Object.entries(valores).forEach(([id, valor]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(valor).padStart(2, '0');
  });
}
actualizarCuenta();
setInterval(actualizarCuenta, 1000);

/* ---- 3. RSVP: 1) ALERTA 6s -> 2) NOMBRE -> 3) WHATSAPP ----- */
const botonesRSVP = document.querySelectorAll('.rsvp-btn');
const mensajeRSVP = document.getElementById('rsvp-feedback');

async function mostrarAlertaSeisSegundos() {
  let intervaloContador;
  await Swal.fire({
    title: '¡Qué alegría que nos acompañes!',
    html: `
      <p style="margin-bottom: 12px; line-height: 1.5;">
        Muchas gracias en verdad, para nosotros es muy importante su
        asistencia. Próximamente estaremos visitándote para entregarte
        tus pases para esta reunión.
      </p>
      <small style="opacity: 0.75;">
        Continuando en <b>${(DURACION_ALERTA_SI_MS / 1000).toFixed(1)}</b> seg...
      </small>
    `,
    icon: 'success',
    timer: DURACION_ALERTA_SI_MS,
    timerProgressBar: true,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => {
      const contador = Swal.getPopup().querySelector('b');
      intervaloContador = setInterval(() => {
        const restante = Swal.getTimerLeft();
        if (contador && typeof restante === 'number') {
          contador.textContent = (restante / 1000).toFixed(1);
        }
      }, 100);
    },
    willClose: () => clearInterval(intervaloContador)
  });
}

async function solicitarNombre(esSi) {
  const { value: nombre, isConfirmed } = await Swal.fire({
    title: esSi ? 'A continuación confirma tu asistencia con tu nombre' : 'Escribe tu nombre',
    text: 'Ingresa tu nombre completo para enviar el mensaje:',
    input: 'text',
    inputPlaceholder: 'Ej. María López',
    showCancelButton: true,
    confirmButtonText: 'Enviar por WhatsApp',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#1b365d',
    inputValidator: (valor) => (!valor || !valor.trim() ? 'Por favor escribe tu nombre.' : undefined)
  });
  return isConfirmed && nombre ? nombre.trim() : null;
}

function abrirWhatsApp(nombre, esSi) {
  const texto = esSi
    ? `Hola muchas felicidades yo ${nombre} confirmo mi asistencia para su evento`
    : `agradezco mucho tu invitacion y te deseo lo mejor en su dia futuros espesos con cariño ${nombre}`;

  if (mensajeRSVP) {
    mensajeRSVP.textContent = esSi
      ? '¡Qué alegría! Abriendo WhatsApp para enviar tu confirmación...'
      : 'Abriendo WhatsApp para enviar tu mensaje...';
  }

  const url = `https://api.whatsapp.com/send/?phone=${WHATSAPP_NUMERO}&text=${encodeURIComponent(texto)}`;
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.target = '_blank';
  enlace.rel = 'noopener noreferrer';
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
}

botonesRSVP.forEach((boton) => {
  boton.addEventListener('click', async () => {
    const esSi = boton.dataset.choice === 'yes';
    botonesRSVP.forEach((b) => b.classList.toggle('selected', b === boton));

    if (esSi) {
      await mostrarAlertaSeisSegundos();
    }
    const nombre = await solicitarNombre(esSi);
    if (!nombre) return;
    abrirWhatsApp(nombre, esSi);
  });
});
