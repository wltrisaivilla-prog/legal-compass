import { useHydrated } from "@/hooks/use-hydrated";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FileText, MessageCircle, PlayCircle, Scale } from "lucide-react";
import licenciado from "@/assets/licenciado.png";
import { activeVideos } from "@/data/videos";


const WelcomeBanner = () => {
  const hydrated = useHydrated();
  return (
    <section className="relative bg-navy-dark text-primary-foreground">
      {/* Fade into the photo section above */}
      <div className="pointer-events-none absolute inset-x-0 -top-20 md:-top-28 h-20 md:h-28 bg-gradient-to-b from-transparent to-navy-dark z-10" />
      {/* Fade into the photo section below */}
      <div className="pointer-events-none absolute inset-x-0 -bottom-20 md:-bottom-28 h-20 md:h-28 bg-gradient-to-b from-navy-dark to-transparent z-10" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        {/* En teléfono la sección de videos queda lejos del primer pantallazo. */}
        {activeVideos.length > 0 && (
          <div className="relative z-20 -mt-6 mb-6 flex justify-center md:hidden">
            <a href="#videos-destacados" className="btn-outline-gold inline-flex items-center gap-2 text-sm">
              <PlayCircle className="w-5 h-5" />
              Ver videos destacados
            </a>
          </div>
        )}
        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
          <motion.div
            initial={hydrated ? { opacity: 0, x: -30 } : false}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex-shrink-0"
          >
            <div className="relative w-48 h-60 sm:w-56 sm:h-72 md:w-64 md:h-80 rounded-lg overflow-hidden border-4 border-gold shadow-xl">
              <img
                src={licenciado}
                alt="Licenciado - Litigios de Guatemala"
                className="w-full h-full object-cover object-top"
                width={320}
                height={400}
              />

            </div>
          </motion.div>

          <motion.div
            initial={hydrated ? { opacity: 0, x: 30 } : false}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
            className="min-w-0 text-center md:text-left"
          >
            <p className="text-gold font-semibold tracking-wider uppercase text-sm mb-3">
              Litigios de Guatemala
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl italic font-bold text-primary-foreground leading-tight mb-4">
              Bienvenido a Litigios de Guatemala
              <span className="sr-only"> | Firma de Abogados y Servicios Legales en Guatemala</span>
            </h1>
            <div className="w-20 h-1 bg-gold mx-auto md:mx-0 mb-5" />
            <p className="text-primary-foreground/90 text-lg md:text-xl max-w-2xl">
              Asesoría Jurídica Profesional con el compromiso de brindarle soluciones legales claras, seguras y a la medida de sus necesidades.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap gap-4 justify-center md:justify-start">
              <Link to="/documentos" className="btn-gold inline-flex items-center justify-center gap-2">
                <FileText className="w-5 h-5" />
                Ver Documentos
              </Link>
              <Link to="/servicios" className="btn-outline-gold inline-flex items-center justify-center gap-2">
                <Scale className="w-5 h-5" />
                Ver Servicios
              </Link>
              <Link to="/contacto" className="btn-outline-gold inline-flex items-center justify-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Asesoría Personalizada
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default WelcomeBanner;
