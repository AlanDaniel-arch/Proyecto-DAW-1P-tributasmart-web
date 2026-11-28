// galeria.js: slideshow de la galería (flechas, puntos, teclado y autoplay) y lightbox de las piezas.
// El slideshow guarda el índice de la diapositiva actual y mueve el carril con transform.

//Seleccionar elementos de la página
const slideshow = document.querySelector(".slideshow");
const lightbox = document.querySelector(".lightbox");
const tiempoAutoplay = 5000; //5 segundos entre diapositivas
let indiceDiapositiva = 0; //número de la diapositiva que se ve (0 = la primera)
let temporizadorSlideshow = null; //guarda el setInterval para poder detenerlo

//DOMContentLoaded espera a que se descargue el HTML; cada parte se inicia solo si existe en la página
document.addEventListener("DOMContentLoaded", function () {
  if (slideshow) { iniciarSlideshow(); }
  if (lightbox) { iniciarLightbox(); }
});

function iniciarSlideshow() {
  conectarControlesSlideshow();
  conectarPausaDelAutoplay();
  mostrarDiapositiva(0);
  iniciarAutoplay();
}

//Flechas, puntos y teclado
function conectarControlesSlideshow() {
  const flechaAnterior = slideshow.querySelector(".slideshow-flecha-anterior");
  const flechaSiguiente = slideshow.querySelector(".slideshow-flecha-siguiente");
  const puntos = slideshow.querySelectorAll(".slideshow-punto");

  flechaAnterior.addEventListener("click", irAnterior);
  flechaSiguiente.addEventListener("click", irSiguiente);

  //Cada punto lleva a su diapositiva; let i crea una copia de i para cada clic
  for (let i = 0; i < puntos.length; i++) {
    puntos[i].addEventListener("click", function () {
      irADiapositiva(i);
    });
  }

  //Se escucha en document para que las flechas del teclado funcionen sin hacer clic antes
  document.addEventListener("keydown", manejarTecladoSlideshow);
}

//El autoplay se pausa mientras el cursor o el foco están sobre el slideshow
function conectarPausaDelAutoplay() {
  slideshow.addEventListener("mouseenter", detenerAutoplay);
  slideshow.addEventListener("mouseleave", iniciarAutoplay);
  slideshow.addEventListener("focusin", detenerAutoplay);
  slideshow.addEventListener("focusout", iniciarAutoplay);
}

//Muestra la diapositiva pedida; después de la última vuelve a la primera
function mostrarDiapositiva(indice) {
  const diapositivas = slideshow.querySelectorAll(".diapositiva");
  const carril = slideshow.querySelector(".slideshow-carril");

  if (indice < 0) { indice = diapositivas.length - 1; }
  if (indice >= diapositivas.length) { indice = 0; }
  indiceDiapositiva = indice;

  //Cada diapositiva mide el 100% del ancho: mover el carril N veces 100% muestra la N
  carril.style.transform = `translateX(-${indice * 100}%)`;
  marcarDiapositivaActiva();
}

//Actualiza los atributos aria para lectores de pantalla y el punto resaltado
function marcarDiapositivaActiva() {
  const diapositivas = slideshow.querySelectorAll(".diapositiva");
  const puntos = slideshow.querySelectorAll(".slideshow-punto");

  for (let i = 0; i < diapositivas.length; i++) {
    if (i === indiceDiapositiva) {
      diapositivas[i].removeAttribute("aria-hidden");
      puntos[i].setAttribute("aria-current", "true");
    } else {
      diapositivas[i].setAttribute("aria-hidden", "true"); //las que no se ven, no se leen
      puntos[i].removeAttribute("aria-current");
    }
  }
}

//Navegación manual: además de mover, reinicia la cuenta de 5 s para no saltar enseguida
function irAnterior() {
  mostrarDiapositiva(indiceDiapositiva - 1);
  reiniciarAutoplay();
}

function irSiguiente() {
  mostrarDiapositiva(indiceDiapositiva + 1);
  reiniciarAutoplay();
}

function irADiapositiva(indice) {
  mostrarDiapositiva(indice);
  reiniciarAutoplay();
}

function manejarTecladoSlideshow(evento) {
  //Alt + flecha es "atrás/adelante" del navegador: no lo tocamos
  if (evento.altKey || evento.ctrlKey || evento.metaKey) { return; }
  //Con una imagen ampliada abierta, las flechas no deben mover el slideshow de atrás
  if (lightbox && lightbox.open) { return; }
  if (evento.key === "ArrowLeft") { irAnterior(); }
  if (evento.key === "ArrowRight") { irSiguiente(); }
}

//Autoplay: avanza solo cada 5 s. aria-live "off" mientras avanza para no interrumpir al lector
function iniciarAutoplay() {
  detenerAutoplay(); //así nunca hay dos temporizadores a la vez
  temporizadorSlideshow = setInterval(avanzarAutomaticamente, tiempoAutoplay);
  slideshow.querySelector(".slideshow-carril").setAttribute("aria-live", "off");
}

function detenerAutoplay() {
  if (temporizadorSlideshow !== null) {
    clearInterval(temporizadorSlideshow);
    temporizadorSlideshow = null;
  }
  //En pausa, el lector sí anuncia el cambio de diapositiva
  slideshow.querySelector(".slideshow-carril").setAttribute("aria-live", "polite");
}

function reiniciarAutoplay() {
  //Solo se reinicia si estaba corriendo; si está en pausa (cursor encima) se queda en pausa
  if (temporizadorSlideshow !== null) { iniciarAutoplay(); }
}

function avanzarAutomaticamente() {
  mostrarDiapositiva(indiceDiapositiva + 1);
}

// Lightbox: imagen ampliada
//Cada pieza es un enlace a su imagen (funciona aunque JS falle). Con JS se abre en un <dialog>.
//El <dialog> cierra solo con la tecla Esc y devuelve el foco al enlace que lo abrió.

function iniciarLightbox() {
  const enlaces = document.querySelectorAll(".pieza-enlace");
  for (const enlace of enlaces) {
    enlace.addEventListener("click", abrirLightbox);
  }
  lightbox.querySelector(".lightbox-cerrar").addEventListener("click", cerrarLightbox);
  lightbox.addEventListener("click", cerrarLightboxSiClicFuera);
}

function abrirLightbox(evento) {
  evento.preventDefault(); //evita que el navegador abra la imagen en otra página
  const enlace = evento.currentTarget;
  const miniatura = enlace.querySelector("img");
  const imagenGrande = lightbox.querySelector(".lightbox-imagen");

  imagenGrande.src = enlace.getAttribute("href");
  imagenGrande.alt = miniatura.alt; //la misma descripción de la miniatura
  lightbox.showModal(); //showModal abre el <dialog> encima de la página
}

function cerrarLightbox() {
  lightbox.close();
}

//Un clic en el fondo oscuro (que cuenta como clic en el propio <dialog>) también lo cierra
function cerrarLightboxSiClicFuera(evento) {
  if (evento.target === lightbox) {
    cerrarLightbox();
  }
}
