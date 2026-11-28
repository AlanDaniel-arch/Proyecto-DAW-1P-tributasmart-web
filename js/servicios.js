// servicios.js: filtro de servicios por categoría y simulador "¿Qué plan me conviene?".
// El simulador es una DEMOSTRACIÓN en JavaScript: no se conecta con el SRI ni guarda datos.

//Seleccionar elementos de la página
const filtroServicios = document.querySelector(".filtro-servicios");
const simulador = document.querySelector(".simulador");
const resultadoSimulador = document.querySelector(".simulador-resultado");
//Planes que puede recomendar el simulador (la clave es el nivel 1, 2 o 3)
const planesSimulador = {
  1: { nombre: "Declara Fácil", precio: "$9,99/mes", detalle: "Incluye IVA semestral, recordatorios y soporte por WhatsApp." },
  2: { nombre: "Orden Tributario", precio: "$19,99/mes", detalle: "Incluye IVA mensual, retenciones, 1 anexo al año y mini-asesoría." },
  3: { nombre: "Smart Premium", precio: "$29,99/mes", detalle: "Incluye todo lo de Orden Tributario, más Renta anual, planificación y reportes." }
};

//DOMContentLoaded espera a que se descargue el HTML; cada parte se inicia solo si existe en la página
document.addEventListener("DOMContentLoaded", function () {
  if (filtroServicios) { iniciarFiltro(); }
  if (simulador) { iniciarSimulador(); }
});

function iniciarFiltro() {
  const botones = filtroServicios.querySelectorAll(".boton-filtro");
  for (const boton of botones) {
    boton.addEventListener("click", elegirCategoria);
  }
}

function elegirCategoria(evento) {
  const boton = evento.currentTarget;
  marcarBotonActivo(boton);
  mostrarServiciosDe(boton.dataset.categoria, boton.textContent); //dataset lee el atributo data-categoria del HTML
}

//El botón elegido se ve activo y lo anuncia aria-pressed
function marcarBotonActivo(botonElegido) {
  const botones = filtroServicios.querySelectorAll(".boton-filtro");
  for (const boton of botones) {
    boton.classList.remove("boton-filtro-activo");
    boton.setAttribute("aria-pressed", "false");
  }
  botonElegido.classList.add("boton-filtro-activo");
  botonElegido.setAttribute("aria-pressed", "true");
}

//Las tarjetas que no coinciden se ocultan con el atributo hidden (el CSS las quita de la vista)
function mostrarServiciosDe(categoria, nombreCategoria) {
  const tarjetas = document.querySelectorAll(".tarjeta-servicio");
  let visibles = 0;

  for (const tarjeta of tarjetas) {
    const coincide = categoria === "todos" || tarjeta.dataset.categoria === categoria;
    tarjeta.hidden = !coincide;
    if (coincide) { visibles++; }
  }
  escribirResumenDelFiltro(visibles, categoria, nombreCategoria);
}

//Texto "Mostrando N servicios": lo leen en voz alta los lectores de pantalla (role="status")
function escribirResumenDelFiltro(cantidad, categoria, nombreCategoria) {
  const resumen = document.querySelector(".filtro-resumen");
  let palabra = "servicios";
  if (cantidad === 1) { palabra = "servicio"; }

  if (categoria === "todos") {
    resumen.textContent = "Mostrando los " + cantidad + " servicios.";
  } else {
    resumen.textContent = "Mostrando " + cantidad + " " + palabra + " de " + nombreCategoria + ".";
  }
}

function iniciarSimulador() {
  simulador.addEventListener("submit", calcularPlan);
  simulador.addEventListener("change", borrarResultadoDelSimulador); //si cambia una respuesta, el resultado ya no vale
}

function calcularPlan(evento) {
  evento.preventDefault();
  const frecuencia = leerRespuesta("frecuencia-iva");
  const situacion = leerRespuesta("situacion");
  const necesidad = leerRespuesta("necesidad");

  if (frecuencia === 0 || situacion === 0 || necesidad === 0) {
    mostrarAvisoDelSimulador();
    return; //return corta la ejecucion del codigo
  }
  //Cada respuesta vale 1, 2 o 3: gana la más exigente (1 Declara Fácil, 2 Orden Tributario, 3 Smart Premium)
  const nivel = Math.max(frecuencia, situacion, necesidad);
  mostrarPlanSugerido(planesSimulador[nivel]);
}

//Devuelve el valor de la opción marcada, o 0 si la pregunta no tiene respuesta
function leerRespuesta(nombrePregunta) {
  const elegida = simulador.querySelector(`input[name="${nombrePregunta}"]:checked`);
  if (elegida === null) { return 0; }
  return Number(elegida.value);
}

function mostrarPlanSugerido(plan) {
  borrarResultadoDelSimulador();
  agregarAlResultado(crearParrafo("Resultado orientativo", "simulador-resultado-titulo"));
  agregarAlResultado(crearParrafo(`Te sugerimos el plan ${plan.nombre} (${plan.precio}). ${plan.detalle}`, ""));
  agregarAlResultado(crearParrafo("Es solo una guía. En tu Smart Check gratis confirmamos qué plan se ajusta a tu caso.", ""));
  agregarAlResultado(crearEnlaceDeWhatsApp());
  resultadoSimulador.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function mostrarAvisoDelSimulador() {
  borrarResultadoDelSimulador();
  agregarAlResultado(crearParrafo("Responde las 3 preguntas para ver tu plan sugerido.", "mensaje-error"));
}

function borrarResultadoDelSimulador() {
  resultadoSimulador.textContent = "";
}

function agregarAlResultado(elemento) {
  resultadoSimulador.appendChild(elemento);
}

//Se crean con textContent (no innerHTML): el texto nunca se interpreta como HTML
function crearParrafo(texto, clase) {
  const parrafo = document.createElement("P"); //la etiqueta se escribe en MAYÚSCULAS
  parrafo.textContent = texto;
  if (clase !== "") { parrafo.className = clase; }
  return parrafo;
}

//Reutiliza el enlace del botón flotante de WhatsApp para no repetir la dirección
function crearEnlaceDeWhatsApp() {
  const enlace = document.createElement("A");
  enlace.className = "boton-principal";
  enlace.href = document.querySelector(".boton-whatsapp").href;
  enlace.target = "_blank";
  enlace.rel = "noopener";
  enlace.textContent = "Agenda tu Smart Check gratis";
  return enlace;
}
