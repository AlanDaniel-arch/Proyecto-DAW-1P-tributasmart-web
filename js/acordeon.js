// acordeon.js: preguntas frecuentes. Solo una pregunta queda abierta a la vez.
// JS cambia la clase acordeon-abierto y aria-expanded; la altura se anima en el CSS.

//Seleccionar elementos de la página
const acordeonPreguntas = document.querySelector(".acordeon");

//DOMContentLoaded espera a que se descargue el HTML; solo se inicia si la página tiene el acordeón
document.addEventListener("DOMContentLoaded", function () {
  if (acordeonPreguntas) { iniciarAcordeon(); }
});

function iniciarAcordeon() {
  const botones = acordeonPreguntas.querySelectorAll(".acordeon-boton");
  for (const boton of botones) {
    boton.addEventListener("click", alternarPregunta);
  }
}

function alternarPregunta(evento) {
  const boton = evento.currentTarget;
  const estabaAbierta = boton.getAttribute("aria-expanded") === "true";

  //Primero se cierran todas; después se abre la pulsada, salvo que ya estuviera abierta
  cerrarTodasLasPreguntas();
  if (!estabaAbierta) {
    abrirPregunta(boton);
  }
}

function cerrarTodasLasPreguntas() {
  const items = acordeonPreguntas.querySelectorAll(".acordeon-item");
  for (const item of items) {
    item.classList.remove("acordeon-abierto");
    item.querySelector(".acordeon-boton").setAttribute("aria-expanded", "false");
  }
}

function abrirPregunta(boton) {
  const item = boton.closest(".acordeon-item"); //closest sube por los padres hasta encontrar el selector
  item.classList.add("acordeon-abierto");
  boton.setAttribute("aria-expanded", "true"); //avisa a los lectores de pantalla
}
