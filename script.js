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
