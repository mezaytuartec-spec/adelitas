/* =============================================================
   ADELITAS — manifest.js
   Datos de marca y textos dinámicos (los que JS genera).
   Todo el contenido estático vive en el HTML, no acá.
   ============================================================= */
(function () {
  "use strict";

  window.__ADELITAS__ = {
    phoneHref: "tel:+15054744897",
    phoneLabel: "(505) 474-4897",
    email: "adelitassantafe@gmail.com",
    orderUrl: "https://fromtherestaurant.com/adelitas-mexican-restaurant/locations/",
    timezone: "America/Denver",

    /* Horarios: día de la semana (0 = domingo) → [hora apertura, hora cierre] en 24h */
    hours: {
      0: [8, 21],
      1: [9, 21],
      2: [9, 21],
      3: [9, 21],
      4: [9, 21],
      5: [9, 21],
      6: [8, 21]
    },

    /* Módulo Red / Green / Christmas */
    chile: {
      red: {
        img: "assets/img/chile-red.webp",
        alt: {
          en: "Stuffed sopapilla smothered in red chile and melted cheese",
          es: "Sopapilla rellena bañada en chile rojo con queso gratinado"
        },
        name: { en: "Red", es: "Rojo" },
        desc: {
          en: "Dried red pods, roasted and ground. Deep, earthy, with a heat that arrives slowly and stays. It's what goes over the enchiladas, the carne adovada and the breakfast burrito.",
          es: "Chiles rojos secos, tostados y molidos. Profundo, terroso, con un picor que llega despacio y se queda. Es lo que va sobre las enchiladas, la carne adovada y el burrito de desayuno."
        }
      },
      green: {
        img: "assets/img/chile-green.webp",
        alt: {
          en: "Green chile piled on a burger, New Mexico style",
          es: "Chile verde sobre una hamburguesa, al estilo de Nuevo México"
        },
        name: { en: "Green", es: "Verde" },
        desc: {
          en: "Hatch green chile, fire-roasted and chopped. Brighter, sharper, hotter up front. Best on the cheeseburger, the stuffed sopapilla and anything with cheese.",
          es: "Chile verde de Hatch, asado al fuego y picado. Más brillante, más filoso, pica de entrada. Va perfecto en la hamburguesa, la sopapilla rellena y todo lo que lleve queso."
        }
      },
      christmas: {
        img: "assets/img/chile-christmas.webp",
        alt: {
          en: "A smothered burrito served half red chile, half green chile — Christmas style",
          es: "Burrito bañado mitad chile rojo y mitad chile verde, estilo Christmas"
        },
        name: { en: "Christmas", es: "Christmas" },
        desc: {
          en: "Half red, half green, one plate. It is not a gimmick and it is not indecision — it's how half of New Mexico orders. Say \"Christmas\" and the kitchen knows.",
          es: "Mitad rojo, mitad verde, en el mismo plato. No es un truco ni indecisión: es como pide medio Nuevo México. Decí \"Christmas\" y en la cocina ya saben."
        }
      }
    },

    /* Textos que se arman por JS (el resto vive en el HTML con data-es) */
    i18n: {
      en: {
        openNow: "Open now",
        closesAt: "Closes {time}",
        closed: "Closed",
        opensAt: "Opens {time}",
        opensTomorrow: "Opens tomorrow {time}",
        mailSubject: "Event inquiry — Adelitas",
        mailBody: "Hi Adelitas,\n\nI'd like to ask about an event.\n\nName: {name}\nPhone: {phone}\nDate: {date}\nGuests: {guests}\n\nThank you.",
        formIncomplete: "Please fill in the four fields.",
        formSent: "Your email app is opening with the inquiry ready to send.",
        noResults: "No dishes match that search. Try \"shrimp\", \"chile\" or \"huevos\"."
      },
      es: {
        openNow: "Abierto ahora",
        closesAt: "Cierra {time}",
        closed: "Cerrado",
        opensAt: "Abre {time}",
        opensTomorrow: "Abre mañana {time}",
        mailSubject: "Consulta por evento — Adelitas",
        mailBody: "Hola Adelitas,\n\nQuiero consultar por un evento.\n\nNombre: {name}\nTeléfono: {phone}\nFecha: {date}\nPersonas: {guests}\n\nGracias.",
        formIncomplete: "Completá los cuatro campos, por favor.",
        formSent: "Se está abriendo tu app de correo con la consulta lista para enviar.",
        noResults: "Ningún plato coincide con esa búsqueda. Probá con \"camarón\", \"chile\" o \"huevos\"."
      }
    }
  };
})();
