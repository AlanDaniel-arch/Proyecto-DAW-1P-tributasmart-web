// formulario.js: validación y envío del formulario de contacto (Netlify Forms).
// Patrón de clase: el objeto datos guarda lo escrito (leerTexto) y el submit lo valida; además valida formato y muestra un error junto a cada campo.

//Seleccionar elementos de la página
//El id de cada campo es igual a su clave en el objeto datos
const formulario = document.querySelector(".formulario");
const campoNombre = document.getElementById("nombre");
const campoCorreo = document.getElementById("correo");
const campoServicio = document.getElementById("servicio");
const campoMensaje = document.getElementById("mensaje");
const campoConsentimiento = document.getElementById("consentimiento");
const errorNombre = document.getElementById("error-nombre");
const errorCorreo = document.getElementById("error-correo");
const errorMensaje = document.getElementById("error-mensaje");
const errorConsentimiento = document.getElementById("error-consentimiento");
const contadorMensaje = document.getElementById("contador-mensaje");
const zonaAlerta = document.querySelector(".formulario-estado"); //aquí se agregan los mensajes .error y .correcto
const botonEnviar = document.querySelector(".formulario .boton-principal");
const datos = { nombre: "", correo: "", servicio: "", mensaje: "" };
const reglaLetras = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]+$/; //solo letras, tildes, ñ y espacios
const reglaCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/; //algo@dominio.xx (sin espacios)

//DOMContentLoaded espera a que se descargue el HTML; solo se inicia si la página tiene el formulario
document.addEventListener("DOMContentLoaded", function () {
  if (formulario) { iniciarFormulario(); }
});

function iniciarFormulario() {
  //input se activa con cada tecla; change al salir del campo, al elegir en el select o al autocompletar
  const camposDeDatos = [campoNombre, campoCorreo, campoServicio, campoMensaje];
  for (const campo of camposDeDatos) {
    campo.addEventListener("input", leerTexto);
    campo.addEventListener("change", leerTexto);
  }

  conectarValidacion(campoNombre, validarNombre);
  conectarValidacion(campoCorreo, validarCorreo);
  conectarValidacion(campoMensaje, validarMensaje);
  campoConsentimiento.addEventListener("change", function () {
    validarConsentimiento(campoConsentimiento.checked);
  });
  campoMensaje.addEventListener("input", actualizarContador);

  formulario.addEventListener("submit", function (evento) {
    evento.preventDefault(); //por defecto un botón submit recarga la página
    quitarAlerta();
    leerCamposDelFormulario(); //el autocompletado puede llenar los campos sin disparar "input"
    const { nombre, correo, mensaje } = datos; //destructuring

    //Se hacen las 4 validaciones (sin cortar en la primera) para marcar todos los errores a la vez
    const nombreCorrecto = validarNombre(nombre);
    const correoCorrecto = validarCorreo(correo);
    const mensajeCorrecto = validarMensaje(mensaje);
    const consentimientoCorrecto = validarConsentimiento(campoConsentimiento.checked);

    if (!nombreCorrecto || !correoCorrecto || !mensajeCorrecto || !consentimientoCorrecto) {
      mostrarError("Revisa los campos marcados para poder enviar tu consulta.");
      enfocarPrimerError();
      return; //return corta la ejecucion del codigo
    }

    enviarFormulario(nombre);
  });
}

//Guarda en datos lo escrito: la clave es el id del campo. trim quita los espacios del inicio y del final.
function leerTexto(e) {
  datos[e.target.id] = e.target.value.trim();
}

//Al enviar se lee el valor real de cada campo (no solo lo que guardó "input")
function leerCamposDelFormulario() {
  datos.nombre = campoNombre.value.trim();
  datos.correo = campoCorreo.value.trim();
  datos.servicio = campoServicio.value.trim();
  datos.mensaje = campoMensaje.value.trim();
}

//Valida al salir del campo (blur). Después de la primera validación, valida en cada tecla (input),
//así el error desaparece apenas se corrige, pero no regaña mientras se escribe por primera vez.
function conectarValidacion(campo, funcionValidar) {
  campo.addEventListener("blur", function () {
    funcionValidar(campo.value.trim());
  });
  campo.addEventListener("input", function () {
    if (campo.hasAttribute("aria-invalid")) { funcionValidar(campo.value.trim()); }
  });
}

// Reglas de validación: cada función devuelve true (correcto) o false (con error)

function validarNombre(valor) {
  const cantidadLetras = valor.replace(/\s/g, "").length; //cuenta letras sin contar espacios

  if (valor === "") {
    mostrarErrorDeCampo(campoNombre, errorNombre, "Escribe tu nombre.");
    return false;
  }
  if (!reglaLetras.test(valor)) {
    mostrarErrorDeCampo(campoNombre, errorNombre, "Tu nombre solo puede tener letras y espacios.");
    return false;
  }
  if (cantidadLetras < 3) {
    mostrarErrorDeCampo(campoNombre, errorNombre, "Tu nombre debe tener al menos 3 letras.");
    return false;
  }
  marcarCampoCorrecto(campoNombre, errorNombre);
  return true;
}

function validarCorreo(valor) {
  if (valor === "") {
    mostrarErrorDeCampo(campoCorreo, errorCorreo, "Escribe tu correo.");
    return false;
  }
  if (!reglaCorreo.test(valor)) {
    mostrarErrorDeCampo(campoCorreo, errorCorreo, "Revisa tu correo: debe tener el formato nombre@dominio.com.");
    return false;
  }
  marcarCampoCorrecto(campoCorreo, errorCorreo);
  return true;
}

function validarMensaje(valor) {
  if (valor === "") {
    mostrarErrorDeCampo(campoMensaje, errorMensaje, "Escribe tu mensaje.");
    return false;
  }
  if (valor.length < 10) {
    mostrarErrorDeCampo(campoMensaje, errorMensaje, "Tu mensaje debe tener al menos 10 caracteres.");
    return false;
  }
  marcarCampoCorrecto(campoMensaje, errorMensaje);
  return true;
}

function validarConsentimiento(marcado) {
  if (!marcado) {
    mostrarErrorDeCampo(campoConsentimiento, errorConsentimiento, "Debes aceptar el uso de tus datos para poder responderte.");
    return false;
  }
  marcarCampoCorrecto(campoConsentimiento, errorConsentimiento);
  return true;
}

// Errores junto a cada campo

//El texto va en el <span> junto al campo; aria-invalid avisa a los lectores de pantalla
function mostrarErrorDeCampo(campo, spanError, texto) {
  spanError.textContent = texto;
  campo.setAttribute("aria-invalid", "true");
  campo.closest(".campo").classList.remove("campo-valido");
}

function marcarCampoCorrecto(campo, spanError) {
  spanError.textContent = "";
  campo.setAttribute("aria-invalid", "false");
  campo.closest(".campo").classList.add("campo-valido");
}

function enfocarPrimerError() {
  const primerError = formulario.querySelector('[aria-invalid="true"]');
  if (primerError) { primerError.focus(); }
}

//Deja el formulario como nuevo: sin errores, sin bordes de color y con el contador en 0
function limpiarEstadosDelFormulario() {
  const campos = formulario.querySelectorAll("[aria-invalid]");
  for (const campo of campos) {
    campo.removeAttribute("aria-invalid");
    campo.closest(".campo").classList.remove("campo-valido");
  }
  const errores = formulario.querySelectorAll(".mensaje-error");
  for (const error of errores) {
    error.textContent = "";
  }
  contadorMensaje.textContent = "0/500";
}

function vaciarDatos() {
  datos.nombre = "";
  datos.correo = "";
  datos.servicio = "";
  datos.mensaje = "";
}

function actualizarContador() {
  contadorMensaje.textContent = campoMensaje.value.length + "/500";
}

// Envío

async function enviarFormulario(nombre) {
  const primerNombre = nombre.split(/\s+/)[0];
  cambiarBotonEnviar(true);

  if (estaEnLocal()) {
    terminarConExito(primerNombre); //sin red: así el éxito se puede probar sin errores en la consola
  } else {
    await enviarANetlify(primerNombre);
  }
  cambiarBotonEnviar(false);
}

//En local (archivo abierto con doble clic o localhost) no existe Netlify, el fetch fallaría
function estaEnLocal() {
  const servidor = window.location.hostname;
  return window.location.protocol === "file:" || servidor === "localhost" || servidor === "127.0.0.1";
}

//Netlify Forms recibe un POST a "/" con los datos codificados como formulario (urlencoded)
async function enviarANetlify(primerNombre) {
  const cuerpo = new URLSearchParams(new FormData(formulario)).toString(); //FormData toma todos los campos con name
  try {
    const respuesta = await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: cuerpo
    });
    if (respuesta.ok) {
      terminarConExito(primerNombre);
    } else {
      terminarConFallo();
    }
  } catch (error) {
    terminarConFallo(); //sin internet o servidor caído: mensaje amable, el formulario no se borra
  }
}

function terminarConExito(primerNombre) {
  formulario.reset(); //vacía los campos, pero no quita errores ni colores
  limpiarEstadosDelFormulario();
  vaciarDatos();
  mostrarOK(`¡Gracias, ${primerNombre}! Recibimos tu consulta. Rosa te responderá muy pronto. Si es urgente, escríbenos por WhatsApp.`);
}

function terminarConFallo() {
  mostrarError("No pudimos enviar tu mensaje. Inténtalo de nuevo o escríbenos por WhatsApp.");
}

//Mientras se envía, el botón se desactiva para evitar envíos dobles
function cambiarBotonEnviar(enviando) {
  botonEnviar.disabled = enviando;
  if (enviando) {
    botonEnviar.textContent = "Enviando…";
  } else {
    botonEnviar.textContent = "Enviar mi consulta";
  }
}

// Mensajes generales del formulario (.error y .correcto): textContent, nunca innerHTML

function mostrarError(mensaje) {
  quitarAlerta(); //un solo mensaje a la vez
  const error = document.createElement("P");
  error.textContent = mensaje;
  error.classList.add("error");
  zonaAlerta.appendChild(error);

  setTimeout(() => {
    error.remove();
  }, 5000);
}

function mostrarOK(mensaje) {
  quitarAlerta();
  const correcto = document.createElement("P");
  correcto.textContent = mensaje;
  correcto.classList.add("correcto");
  zonaAlerta.appendChild(correcto);

  setTimeout(() => {
    correcto.remove();
  }, 5000);
}

function quitarAlerta() {
  zonaAlerta.textContent = "";
}
