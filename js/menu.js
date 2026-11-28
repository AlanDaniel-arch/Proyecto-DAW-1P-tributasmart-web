// menu.js: menú hamburguesa para móvil y tablet.
// JS solo cambia la clase menu-abierto y el atributo aria-expanded; el CSS hace la animación.

//Seleccionar elementos de la página
const botonMenu = document.querySelector(".boton-menu");
const menuPrincipal = document.querySelector(".menu");

//DOMContentLoaded espera a que se descargue el HTML; el menú solo se inicia si la página tiene el botón y el menú
document.addEventListener("DOMContentLoaded", function () {
  if (botonMenu && menuPrincipal) { iniciarMenu(); }
});

function iniciarMenu() {
  botonMenu.addEventListener("click", alternarMenu);
  document.addEventListener("keydown", cerrarMenuConEscape);
  document.addEventListener("click", cerrarMenuAlHacerClicFuera);

  // Al elegir un enlace del menú se cierra (también el botón "Smart Check gratis")
  const enlaces = menuPrincipal.querySelectorAll("a");
  for (const enlace of enlaces) {
    enlace.addEventListener("click", cerrarMenu);
  }

  // Si la ventana pasa a escritorio, el menú ya es horizontal: lo dejamos cerrado
  const pantallaEscritorio = window.matchMedia("(min-width: 1024px)"); //matchMedia revisa una media query desde JS
  pantallaEscritorio.addEventListener("change", cerrarMenu);
}

function menuEstaAbierto() {
  return botonMenu.getAttribute("aria-expanded") === "true";
}

function abrirMenu() {
  menuPrincipal.classList.add("menu-abierto");
  botonMenu.setAttribute("aria-expanded", "true"); //avisa a los lectores de pantalla
}

function cerrarMenu() {
  menuPrincipal.classList.remove("menu-abierto");
  botonMenu.setAttribute("aria-expanded", "false");
}

function alternarMenu() {
  if (menuEstaAbierto()) {
    cerrarMenu();
  } else {
    abrirMenu();
  }
}

//Con Esc se cierra y el foco vuelve al botón, para no perder el lugar al navegar con teclado
function cerrarMenuConEscape(evento) {
  if (evento.key === "Escape" && menuEstaAbierto()) {
    cerrarMenu();
    botonMenu.focus();
  }
}

//Un clic fuera del menú y del botón también lo cierra
function cerrarMenuAlHacerClicFuera(evento) {
  const clicDentro = menuPrincipal.contains(evento.target) || botonMenu.contains(evento.target);
  if (menuEstaAbierto() && !clicDentro) {
    cerrarMenu();
  }
}
