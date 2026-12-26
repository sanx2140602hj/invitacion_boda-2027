/* ---- 0. APERTURA DE SOBRE + DESTELLO BLANCO (1.5s) -------- */
const sobreInicial = document.getElementById('envelope-overlay');
const destello = document.getElementById('flash-overlay');

const TIEMPOS_APERTURA = {
  dibujo: 0,
  giroSolapa: 850,
  tarjetaSale: 1350,
  iniciarDestello: 1900,   // Empieza a subir el destello blanco (1.5s total)
  revelarPortada: 2350     // 1900 + 450ms (30% del destello = pantalla 100% blanca)
};

if (sobreInicial) {
  sobreInicial.addEventListener('click', () => {
    if (sobreInicial.dataset.opened === 'true') return;
    sobreInicial.dataset.opened = 'true';

    // 1. Inicia apertura del sobre
    sobreInicial.classList.add('is-drawing');

    setTimeout(() => sobreInicial.classList.add('is-opening'), TIEMPOS_APERTURA.giroSolapa);
    setTimeout(() => sobreInicial.classList.add('is-card-out'), TIEMPOS_APERTURA.tarjetaSale);

    // 2. Inicia el destello blanco de 1.5s
    setTimeout(() => {
      if (destello) destello.classList.add('is-flashing');
    }, TIEMPOS_APERTURA.iniciarDestello);

    // 3. En el punto máximo de blanco (450ms después), oculta el sobre y muestra la invitación
    setTimeout(() => {
      document.body.classList.remove('envelope-locked');
      sobreInicial.classList.add('is-hidden');
      window.scrollTo({ top: 0, behavior: 'instant' });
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
  }, { threshold: 0.12 });
  porRevelar.forEach((el) => observador.observe(el));
} else {
  porRevelar.forEach((el) => el.classList.add('in'));
}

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

/* ---- 3. BOTONES DE CONFIRMACIÓN ---------------------------- */
const botonesRsvp = document.querySelectorAll('.rsvp-btn');
const mensajeRsvp = document.getElementById('rsvp-feedback');

botonesRsvp.forEach((boton) => {
  boton.addEventListener('click', () => {
    botonesRsvp.forEach((b) => b.classList.toggle('selected', b === boton));
    if (mensajeRsvp) {
      mensajeRsvp.textContent = boton.dataset.choice === 'yes'
        ? '¡Qué alegría! Por favor avísanos por teléfono para confirmar.'
        : 'Lo sentimos. Por favor avísanos por teléfono.';
    }
  });
});
