import Link from "next/link";
import {
  Search,
  MapPin,
  ArrowRight,
  Sparkles,
  ArrowUpRight,
  Check,
  House,
  Droplets,
  Clock,
  MessageCircle,
  FileCheck,
  CalendarDays,
  CircleCheck,
  Lightbulb,
  Hammer,
  Paintbrush,
  Sofa,
  Camera,
  Plus,
  Wrench,
  Star,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";
import { publicProfessionals } from "@/lib/queries";
import { ProfessionalCard } from "@/components/professionals";

export default async function Home() {
  const pros = (await publicProfessionals()).slice(0, 3);
  return (
    <div className="of-home">
      <section className="of-hero container">
        <div className="of-copy">
          <div className="of-kicker">
            <span className="of-dot"></span> TU HOGAR, EN BUENAS MANOS
          </div>
          <h1>
            Lo que necesitas.
            <br />A quien necesitas.
            <br />
            <em>Más cerca.</em>
          </h1>
          <p>
            Encuentra profesionales para tu hogar, explica lo que ocurre y organiza la solución sin
            perder tiempo ni conversaciones.
          </p>
          <form className="of-search" action="/profesionales">
            <div>
              <Search size={22} />
              <input aria-label="Qué necesitas" placeholder="¿Qué necesitas arreglar?" name="q" />
            </div>
            <span className="of-location">
              <MapPin size={16} /> Cáceres
            </span>
            <button className="btn primary" type="submit" aria-label="Buscar profesionales">
              <ArrowRight size={22} />
            </button>
          </form>
          <div className="of-hero-actions">
            <Link className="btn primary" href="/solicitar">
              <Sparkles size={18} /> No sé qué le pasa <ArrowUpRight size={16} />
            </Link>
            <Link className="text-link" href="/para-profesionales">
              Soy profesional <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="of-trust">
            <span>
              <Check size={16} /> Sin compromiso
            </span>
            <span>
              <Check size={16} /> Presupuesto antes de reservar
            </span>
          </div>
        </div>
        <div className="of-stage" aria-label="Ejemplo ilustrativo de cómo funciona OFICERCA">
          <span className="of-stage-caption">
            <span className="of-dot"></span> ASÍ FUNCIONA
          </span>
          <div className="of-orbit orbit-a"></div>
          <div className="of-orbit orbit-b"></div>
          <div className="of-device">
            <div className="of-device-top">
              <span className="of-mini-brand">
                <House size={18} /> oficerca.
              </span>
              <span className="of-pill">Ejemplo de solicitud</span>
            </div>
            <div className="of-device-body">
              <div className="of-device-icon">
                <Droplets size={27} />
              </div>
              <small>ESTADO DE LA SOLICITUD</small>
              <h3>Un grifo que gotea.</h3>
              <div className="of-timeline">
                <div>
                  <Check size={15} />
                  <span>Problema descrito</span>
                </div>
                <div>
                  <Check size={15} />
                  <span>Profesional seleccionado</span>
                </div>
                <div className="of-current">
                  <Clock size={15} />
                  <span>Propuesta recibida</span>
                </div>
              </div>
              <div className="of-chat">
                <MessageCircle size={19} />
                <div>
                  <strong>Podemos ayudarte.</strong>
                  <p>Revisamos lo que ocurre y acordamos el siguiente paso.</p>
                </div>
              </div>
              <div className="of-device-bottom">
                <span>Todo en un mismo lugar.</span>
                <span>
                  <ArrowRight size={19} />
                </span>
              </div>
            </div>
          </div>
          <div className="of-float of-float-one">
            <span className="of-float-icon">
              <FileCheck size={22} />
            </span>
            <div>
              <small>PRESUPUESTO</small>
              <strong>Claro, antes de reservar.</strong>
            </div>
          </div>
          <div className="of-float of-float-two">
            <span className="of-float-icon">
              <CalendarDays size={22} />
            </span>
            <div>
              <small>TU PRÓXIMA CITA</small>
              <strong>Todo organizado.</strong>
            </div>
            <CircleCheck size={19} />
          </div>
          <span className="of-stage-foot">ILUSTRACIÓN DEL FLUJO · DATOS DE EJEMPLO</span>
        </div>
      </section>
      <section className="of-categories container of-reveal">
        <div className="of-category-head">
          <div>
            <span className="of-kicker">TODOS LOS OFICIOS, UNA PLATAFORMA</span>
            <h2>¿En qué podemos ayudarte?</h2>
          </div>
          <span className="of-caption">Alpha disponible: fontanería en Cáceres</span>
        </div>
        <div className="of-category-grid">
          <Link className="of-category of-available" href="/profesionales">
            <span className="of-category-icon">
              <Droplets size={28} />
            </span>
            <strong>Fontanería</strong>
            <small>Disponible en la demo</small>
            <ArrowUpRight size={17} className="of-cat-arrow" />
          </Link>
          <div className="of-category">
            <span className="of-category-icon">
              <Lightbulb size={28} />
            </span>
            <strong>Electricidad</strong>
            <small>Previsto</small>
          </div>
          <div className="of-category">
            <span className="of-category-icon">
              <Hammer size={28} />
            </span>
            <strong>Carpintería</strong>
            <small>Previsto</small>
          </div>
          <div className="of-category">
            <span className="of-category-icon">
              <Paintbrush size={28} />
            </span>
            <strong>Pintura</strong>
            <small>Previsto</small>
          </div>
          <div className="of-category">
            <span className="of-category-icon">
              <Sparkles size={28} />
            </span>
            <strong>Limpieza</strong>
            <small>Previsto</small>
          </div>
          <div className="of-category">
            <span className="of-category-icon">
              <Sofa size={28} />
            </span>
            <strong>Montaje</strong>
            <small>Previsto</small>
          </div>
        </div>
      </section>
      <section id="como-funciona" className="section container of-how">
        <div className="of-heading of-reveal">
          <span className="of-kicker">SIN COMPLICACIONES</span>
          <h2>
            De «¿y ahora qué?»
            <br />a <em>«ya está».</em>
          </h2>
          <p>Un proceso claro, pensado tanto para ti como para quien va a resolverlo.</p>
        </div>
        <div className="of-steps">
          <article className="of-step of-reveal">
            <div className="of-step-top">
              <span className="of-step-icon">
                <MessageCircle size={27} />
              </span>
              <span>01 /</span>
            </div>
            <div className="of-step-visual">
              <div className="of-mini-input">
                <Camera size={20} /> Añade una fotografía <Plus size={16} />
              </div>
              <div className="of-mini-bubble">El grifo pierde agua desde ayer.</div>
            </div>
            <h3>Cuéntanos qué ocurre.</h3>
            <p>Descríbelo con tus palabras. No necesitas conocer el nombre técnico de la pieza.</p>
            <Link className="text-link" href="/solicitar">
              Describir mi problema <ArrowRight size={16} />
            </Link>
          </article>
          <article className="of-step of-reveal">
            <div className="of-step-top">
              <span className="of-step-icon">
                <Wrench size={27} />
              </span>
              <span>02 /</span>
            </div>
            <div className="of-step-visual">
              <div className="of-mini-profile">
                <span>
                  <Wrench size={21} />
                </span>
                <div>
                  <strong>Tu profesional</strong>
                  <small>Especialidad y tarifa</small>
                </div>
                <Star size={19} />
              </div>
              <div className="of-mini-bubble">Compara y conversa antes de decidir.</div>
            </div>
            <h3>Encuentra buenas manos.</h3>
            <p>
              Compara perfiles, tarifas y disponibilidad. Recibe una propuesta clara del
              profesional.
            </p>
            <Link className="text-link" href="/profesionales">
              Explorar profesionales <ArrowRight size={16} />
            </Link>
          </article>
          <article className="of-step of-reveal">
            <div className="of-step-top">
              <span className="of-step-icon">
                <CalendarDays size={27} />
              </span>
              <span>03 /</span>
            </div>
            <div className="of-step-visual">
              <div className="of-mini-calendar">
                <span>L</span>
                <span>M</span>
                <span>X</span>
                <span>J</span>
                <span>V</span>
                <b>23</b>
                <b className="chosen">24</b>
                <b>25</b>
                <b>26</b>
                <b>27</b>
              </div>
              <div className="of-mini-bubble">
                <CircleCheck size={17} /> Cita confirmada · ejemplo
              </div>
            </div>
            <h3>Ponle fecha a la solución.</h3>
            <p>Acepta el presupuesto y reserva un hueco. Mensajes, citas y acuerdos, juntos.</p>
            <Link className="text-link" href="/solicitar">
              Empezar <ArrowRight size={16} />
            </Link>
          </article>
        </div>
      </section>
      <section className="section of-prof-section">
        <div className="container">
          <div className="section-heading of-reveal">
            <div>
              <span className="of-kicker">EMPEZAMOS POR LO CERCANO</span>
              <h2>Profesionales de la demo.</h2>
              <p>Explora cómo funciona la búsqueda de fontanería en Cáceres.</p>
            </div>
            <Link className="btn primary" href="/profesionales">
              Ver profesionales <ArrowRight size={18} />
            </Link>
          </div>
          <p className="demo-note">
            <span className="demo-tag">DEMO</span> Perfiles ficticios. No representan a
            profesionales activos.
          </p>
          <div className="professional-grid">
            {pros.map((professional, index) => (
              <ProfessionalCard key={professional.id} professional={professional} index={index} />
            ))}
          </div>
        </div>
      </section>
      <section className="section container">
        <div className="of-pro-banner of-reveal">
          <div>
            <span className="of-kicker">TU OFICIO, TU NEGOCIO</span>
            <h2>
              Menos gestión.
              <br />
              Más tiempo para <em>tu trabajo.</em>
            </h2>
            <p>
              Organiza tus clientes, tus citas, tus servicios y los presupuestos en un mismo
              espacio.
            </p>
            <Link className="btn cream" href="/para-profesionales">
              Descubre tu espacio profesional <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="of-agenda">
            <div className="of-agenda-header">
              <strong>Mi agenda</strong>
              <CalendarDays size={21} />
            </div>
            <small>VISTA ILUSTRATIVA</small>
            <div className="of-appointment">
              <span>09:00</span>
              <div>
                <strong>Revisión de grifería</strong>
                <small>Cliente habitual</small>
              </div>
              <CircleCheck size={20} />
            </div>
            <div className="of-appointment free">
              <span>11:00</span>
              <div>Hueco disponible</div>
              <Plus size={20} />
            </div>
            <div className="of-appointment">
              <span>12:00</span>
              <div>
                <strong>Visita de diagnóstico</strong>
                <small>Solicitud OFICERCA</small>
              </div>
              <CalendarDays size={20} />
            </div>
          </div>
        </div>
      </section>
      <section className="section container faq">
        <div className="of-reveal">
          <span className="of-kicker">LAS COSAS CLARAS</span>
          <h2>Antes de empezar.</h2>
          <p>OFICERCA es una alpha de demostración.</p>
        </div>
        <div className="of-reveal">
          <details>
            <summary>
              ¿Y si no sé cuál es el problema?
              <ChevronDown size={18} />
            </summary>
            <p>
              Describe lo que notas, elige síntomas y añade fotografías. El profesional decide si
              necesita una visita antes de presupuestar.
            </p>
          </details>
          <details>
            <summary>
              ¿Puedo contratar a estos profesionales?
              <ChevronDown size={18} />
            </summary>
            <p>
              Los perfiles son ficticios. Puedes explorar los pasos de la demo, pero no se contratan
              servicios reales ni se procesan pagos.
            </p>
          </details>
          <details>
            <summary>
              ¿Tengo que registrarme para buscar?
              <ChevronDown size={18} />
            </summary>
            <p>
              Puedes explorar y comparar perfiles sin cuenta. Necesitas una cuenta para enviar
              solicitudes y conversar en privado.
            </p>
          </details>
          <details>
            <summary>
              ¿También sirve para mis clientes de siempre?
              <ChevronDown size={18} />
            </summary>
            <p>
              Como profesional puedes registrar tus clientes, añadir citas y gestionar su historial.
              No se les asigna comisión de captación.
            </p>
          </details>
          <details>
            <summary>
              ¿Atendéis emergencias?
              <ChevronDown size={18} />
            </summary>
            <p>
              La alpha se centra en fontanería doméstica no urgente. No es un servicio de
              emergencias ni garantiza respuesta inmediata.
            </p>
          </details>
        </div>
      </section>
      <section className="container section">
        <div className="of-final of-reveal">
          <ShieldCheck size={38} />
          <h2>Tu problema, en buenas manos.</h2>
          <p>El primer paso es contar qué ocurre.</p>
          <Link className="btn primary" href="/solicitar">
            Cuéntanos qué ocurre <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
