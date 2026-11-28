// animaciones.js: aparición de elementos al hacer scroll y botón "volver arriba".
// Los elementos se ocultan con la clase revelar y aparecen con revelar-visible; el CSS hace la animación.

//Seleccionar elementos de la página
const selectoresARevelar =
  ".seccion-titulo, .seccion-intro, .tarjeta, .tarjeta-servicio, .tarjeta-plan, " +
  ".tarjeta-simulador, .paso, .tarjeta-rosa, .tarjeta-pieza, .acordeon-item, .slideshow, .formulario, " +
  ".cta-final-contenido";
const distanciaBotonSubir = 400; //píxeles de scroll antes de mostrar el botón
const botonSubir = document.querySelector(".boton-subir");
let observadorRevelado = null; //vigila cuándo cada elemento entra en pantalla

//DOMContentLoaded espera a que se descargue el HTML
document.addEventListener("DOMContentLoaded", function () {
  if ("IntersectionObserver" in window) { iniciarAparicionAlHacerScroll(); } //sin él, todo se queda visible
  if (botonSubir) { iniciarBotonSubir(); }
});

function iniciarAparicionAlHacerScroll() {
  //IntersectionObserver avisa cuando un elemento entra en la pantalla (threshold 0.1 = se ve el 10%)
  observadorRevelado = new IntersectionObserver(revelarElementosVisibles, { threshold: 0.1 });
  const elementos = document.querySelectorAll(selectoresARevelar);
  for (const elemento of elementos) {
    prepararElementoParaRevelar(elemento);
  }
}

//Solo se ocultan los elementos que están debajo de la pantalla; los que ya se ven no parpadean
function prepararElementoParaRevelar(elemento) {
  const posicion = elemento.getBoundingClientRect();
  if (posicion.top > window.innerHeight) {
    elemento.classList.add("revelar");
    observadorRevelado.observe(elemento);
  }
}

function revelarElementosVisibles(entradas) {
  for (const entrada of entradas) {
    if (entrada.isIntersecting) {
      mostrarElementoRevelado(entrada.target);
      observadorRevelado.unobserve(entrada.target); //ya apareció: no hace falta seguir vigilándolo
    }
  }
}

function mostrarElementoRevelado(elemento) {
  elemento.classList.add("revelar-visible");
  elemento.addEventListener("transitionend", terminarRevelado);
}

//Al terminar la animación se quitan las clases, así el elemento recupera sus transiciones normales
function terminarRevelado(evento) {
  const elemento = evento.currentTarget;
  if (evento.target !== elemento) { return; } //ignora transiciones de elementos hijos
  elemento.classList.remove("revelar", "revelar-visible");
  elemento.removeEventListener("transitionend", terminarRevelado);
}

function iniciarBotonSubir() {
  window.addEventListener("scroll", actualizarBotonSubir, { passive: true }); //passive: el scroll no espera a esta función
  actualizarBotonSubir(); //por si la página se recarga ya desplazada
}

//El botón es un enlace a #arriba; el desplazamiento suave lo hace el CSS (scroll-behavior)
function actualizarBotonSubir() {
  if (window.scrollY > distanciaBotonSubir) {
    botonSubir.classList.add("boton-subir-visible");
  } else {
    botonSubir.classList.remove("boton-subir-visible");
  }
}
