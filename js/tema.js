// tema.js: tema claro / oscuro. Va en el <head>, sin defer: el tema guardado se aplica antes de pintar la página y así no parpadea.
// La elección se recuerda con sessionStorage (entre páginas) y localStorage (entre visitas); si no hay ninguna, la página empieza en claro.

const claveTema = "tema-tributasmart-v2"; //nombre con el que se guarda la elección
let botonTema = null; //cuando carga este archivo el botón aún no existe: se busca en DOMContentLoaded

//Se ejecuta apenas carga este archivo: aplica el tema guardado antes de que se pinte la página
aplicarTema(leerTemaElegido());

//DOMContentLoaded espera a que se descargue el HTML; entonces ya existe el botón
document.addEventListener("DOMContentLoaded", function () {
  botonTema = document.querySelector(".boton-tema");
  if (botonTema) { iniciarTema(); }
});

function iniciarTema() {
  aplicarTema(leerTemaElegido()); //ahora que el botón existe, también se actualiza su aria-pressed
  botonTema.addEventListener("click", alternarTema);
}

//Orden: 1) lo elegido en esta visita, 2) lo elegido otro día, 3) claro (por defecto).
//sessionStorage hace falta porque Firefox, con archivos locales (file://), da a cada archivo su propio localStorage.
function leerTemaElegido() {
  const deEstaVisita = leerDeAlmacenamiento("sessionStorage");
  if (deEstaVisita === "oscuro" || deEstaVisita === "claro") {
    return deEstaVisita;
  }
  const deOtroDia = leerDeAlmacenamiento("localStorage");
  if (deOtroDia === "oscuro" || deOtroDia === "claro") {
    return deOtroDia;
  }
  return "claro";
}

//Pone o quita data-tema="oscuro" en <html>; el CSS cambia todos los colores con las variables
function aplicarTema(tema) {
  const esOscuro = tema === "oscuro";
  if (esOscuro) {
    document.documentElement.setAttribute("data-tema", "oscuro");
  } else {
    document.documentElement.removeAttribute("data-tema");
  }
  if (botonTema) {
    botonTema.setAttribute("aria-pressed", String(esOscuro)); //"true" o "false" para lectores de pantalla
  }
}

function alternarTema() {
  const temaActual = document.documentElement.getAttribute("data-tema");
  let temaNuevo = "oscuro";
  if (temaActual === "oscuro") {
    temaNuevo = "claro";
  }
  aplicarTema(temaNuevo);
  guardarTema(temaNuevo);
}

function guardarTema(tema) {
  guardarEnAlmacenamiento("sessionStorage", tema);
  guardarEnAlmacenamiento("localStorage", tema);
}

//El almacenamiento puede estar bloqueado (modo privado, permisos): siempre dentro de try/catch.
//Se recibe el nombre ("sessionStorage" o "localStorage") porque con el almacenamiento bloqueado
//hasta nombrarlo da error, y así ese error queda dentro del try.
function leerDeAlmacenamiento(nombreAlmacen) {
  try {
    return window[nombreAlmacen].getItem(claveTema);
  } catch (error) {
    return null;
  }
}

function guardarEnAlmacenamiento(nombreAlmacen, tema) {
  try {
    window[nombreAlmacen].setItem(claveTema, tema);
  } catch (error) {
    //Sin almacenamiento el tema solo dura mientras la página está abierta
  }
}
