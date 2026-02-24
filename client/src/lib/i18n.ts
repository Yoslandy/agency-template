/**
 * I18N SETUP
 * ==========
 * Multi-language support using i18next.
 * 
 * To customize:
 * - Add new language files in this same pattern
 * - Update supportedLngs array below
 * - Translate all strings in the resources object
 * 
 * Currently supports: English (en), Spanish (es)
 */
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const resources = {
  en: {
    translation: {
      // Navigation
      "nav.home": "Home",
      "nav.services": "Services",
      "nav.about": "About",
      "nav.contact": "Contact",
      "nav.signIn": "Sign In",
      "nav.getStarted": "Get Started",

      // Home Page
      "home.badge": "Transform Your Digital Presence",
      "home.headline": "We Build Digital Experiences That Drive Growth.",
      "home.subheadline": "Lumina is a premium design and engineering agency. We partner with ambitious brands to create products that people love.",
      "home.cta.services": "Explore Services",
      "home.cta.talk": "Let's Talk",
      "home.feature1.title": "Lightning Fast",
      "home.feature1.desc": "Optimized performance that keeps your users engaged and converts leads.",
      "home.feature2.title": "Data-Driven",
      "home.feature2.desc": "Every design decision is backed by analytics and user behavior insights.",
      "home.feature3.title": "Scalable Systems",
      "home.feature3.desc": "Future-proof architectures built to grow alongside your business.",

      // Services Page
      "services.title": "Our Services & Products",
      "services.subtitle": "Comprehensive solutions designed to elevate your business.",
      "services.inquire": "Inquire",
      "services.empty": "No services currently listed. Please check back later.",

      // About Page
      "about.title": "Engineering the Future",
      "about.p1": "Founded on the principle that great design and flawless engineering should not be mutually exclusive.",
      "about.p2": "We are a collective of designers, engineers, and strategists who believe in the power of digital experiences.",
      "about.stat1": "50+",
      "about.stat1Label": "Projects Delivered",
      "about.stat2": "99%",
      "about.stat2Label": "Client Satisfaction",

      // Contact Page
      "contact.title": "Let's start a conversation",
      "contact.subtitle": "Ready to take your digital presence to the next level? Fill out the form and our team will get back to you within 24 hours.",
      "contact.name": "Your Name",
      "contact.email": "Email Address",
      "contact.phone": "Phone Number",
      "contact.message": "Project Details",
      "contact.send": "Send Message",
      "contact.sending": "Sending...",

      // Footer
      "footer.tagline": "Crafting exceptional digital experiences that elevate brands and captivate audiences globally.",
      "footer.company": "Company",
      "footer.legal": "Legal",
      "footer.privacy": "Privacy Policy",
      "footer.terms": "Terms of Service",

      // Language
      "lang.en": "English",
      "lang.es": "Español",
    }
  },
  es: {
    translation: {
      // Navigation
      "nav.home": "Inicio",
      "nav.services": "Servicios",
      "nav.about": "Nosotros",
      "nav.contact": "Contacto",
      "nav.signIn": "Iniciar Sesion",
      "nav.getStarted": "Empezar",

      // Home Page
      "home.badge": "Transforma Tu Presencia Digital",
      "home.headline": "Construimos Experiencias Digitales Que Impulsan el Crecimiento.",
      "home.subheadline": "Lumina es una agencia premium de diseno e ingenieria. Nos asociamos con marcas ambiciosas para crear productos que la gente ama.",
      "home.cta.services": "Explorar Servicios",
      "home.cta.talk": "Hablemos",
      "home.feature1.title": "Ultra Rapido",
      "home.feature1.desc": "Rendimiento optimizado que mantiene a tus usuarios comprometidos y convierte leads.",
      "home.feature2.title": "Basado en Datos",
      "home.feature2.desc": "Cada decision de diseno esta respaldada por analiticas e insights de comportamiento.",
      "home.feature3.title": "Sistemas Escalables",
      "home.feature3.desc": "Arquitecturas preparadas para el futuro que crecen junto con tu negocio.",

      // Services Page
      "services.title": "Nuestros Servicios y Productos",
      "services.subtitle": "Soluciones integrales disenadas para elevar tu negocio.",
      "services.inquire": "Consultar",
      "services.empty": "No hay servicios listados actualmente. Vuelve pronto.",

      // About Page
      "about.title": "Ingeniando el Futuro",
      "about.p1": "Fundados en el principio de que un gran diseno e ingenieria impecable no deben ser mutuamente excluyentes.",
      "about.p2": "Somos un colectivo de disenadores, ingenieros y estrategas que creen en el poder de las experiencias digitales.",
      "about.stat1": "50+",
      "about.stat1Label": "Proyectos Entregados",
      "about.stat2": "99%",
      "about.stat2Label": "Satisfaccion del Cliente",

      // Contact Page
      "contact.title": "Comencemos una conversacion",
      "contact.subtitle": "Listo para llevar tu presencia digital al siguiente nivel? Completa el formulario y nuestro equipo te respondera dentro de 24 horas.",
      "contact.name": "Tu Nombre",
      "contact.email": "Correo Electronico",
      "contact.phone": "Numero de Telefono",
      "contact.message": "Detalles del Proyecto",
      "contact.send": "Enviar Mensaje",
      "contact.sending": "Enviando...",

      // Footer
      "footer.tagline": "Creando experiencias digitales excepcionales que elevan marcas y cautivan audiencias globalmente.",
      "footer.company": "Empresa",
      "footer.legal": "Legal",
      "footer.privacy": "Politica de Privacidad",
      "footer.terms": "Terminos de Servicio",

      // Language
      "lang.en": "English",
      "lang.es": "Español",
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    supportedLngs: ["en", "es"],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;
