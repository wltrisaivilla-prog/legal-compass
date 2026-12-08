import poster01 from "@/assets/videos/01-prevencion-convivios.jpg";
import poster02 from "@/assets/videos/02-autorizaciones-viaje.jpg";
import poster03 from "@/assets/videos/03-nacionalidad-guatemalteca.jpg";
import poster04 from "@/assets/videos/04-traspaso-vehiculos.jpg";
import poster05 from "@/assets/videos/05-renovacion-arrendamientos.jpg";

export interface FeaturedVideo {
  id: string;
  title: string;
  description: string;
  /** Ruta pública versionada. Los MP4 viven en public_html/media/videos/, fuera del build. */
  src: string;
  poster: string;
  captions?: string;
  /** Texto del video (subtítulos integrados), legible por lectores de pantalla. */
  transcript?: string;
  orientation: "vertical" | "horizontal";
  /** false lo oculta sin borrar la entrada ni el archivo. */
  active: boolean;
}

// El orden de esta lista es el orden en que se muestran.
export const videos: FeaturedVideo[] = [
  {
    id: "prevencion-convivios",
    title: "Si toma, no maneje",
    description: "Una mala decisión puede cambiarlo todo en cuestión de segundos. Disfrute sus convivios de fin de año con responsabilidad.",
    src: "/media/videos/01-prevencion-convivios-v1.mp4",
    poster: poster01,
    transcript: "Una mala decisión puede cambiarlo todo en cuestión de segundos. En esta época de convivios, disfrute con responsabilidad. Si toma, no maneje. Un accidente puede traer consecuencias personales y legales. Si se ve involucrado en un accidente, priorice la seguridad, solicite asistencia de emergencia y contacte a Litigios para recibir orientación legal. En Litigios le brindamos orientación legal, asistencia en el lugar y acompañamiento durante su audiencia. Disfrute estas fiestas con responsabilidad. Guarde nuestro contacto. Cuando necesite asistencia legal, cuente con Litigios. WhatsApp 5899 7508. Ante una emergencia, solicite primero auxilio a los cuerpos de socorro. Cada caso es distinto; no se garantizan resultados. Imágenes referenciales.",
    orientation: "vertical",
    active: true,
  },
  {
    id: "autorizaciones-viaje",
    title: "Viaje con sus documentos en orden",
    description: "Que nada detenga sus vacaciones. Reciba asesoría en cartas poder, autorizaciones de viaje y documentación para viajar con menores o conducir vehículos ajenos o alquilados, según corresponda.",
    src: "/media/videos/02-autorizaciones-viaje-v1.mp4",
    poster: poster02,
    transcript: "¿Todo listo para sus vacaciones? Un documento pendiente podría arruinar su viaje. Boletos comprados, maletas listas y toda la familia emocionada. Pero si viaja con menores o en un vehículo ajeno, podría necesitar una autorización especial. En Litigios le asesoramos y preparamos las autorizaciones legales que necesita para viajar con tranquilidad. Asesoría legal profesional y atención personalizada para preparar correctamente sus documentos antes de viajar. Estas fiestas, que nada detenga sus vacaciones. Escríbanos por WhatsApp. En Litigios estamos para asesorarle. WhatsApp 5899 7508. Los requisitos dependen de las circunstancias y el destino del viaje. Imágenes referenciales.",
    orientation: "vertical",
    active: true,
  },
  {
    id: "nacionalidad-guatemalteca",
    title: "Nacionalidad guatemalteca",
    description: "¿Sus hijos nacieron en el extranjero? Asesoría para formalizar su nacionalidad guatemalteca.",
    src: "/media/videos/03-nacionalidad-guatemalteca-v1.mp4",
    poster: poster03,
    transcript: "Sus hijos nacieron lejos de Guatemala, pero sus raíces también están aquí. Cada diciembre, muchas familias guatemaltecas regresan para reencontrarse con sus seres queridos. Si sus hijos nacieron en el extranjero, ¿ya formalizó su nacionalidad guatemalteca? Aproveche su visita a Guatemala. En Litigios le asesoramos para formalizar la nacionalidad guatemalteca de sus hijos. Asesoría legal profesional y acompañamiento para conocer los requisitos y realizar correctamente sus gestiones. Guatemala también forma parte de su historia. Acérquelos a sus raíces. Escríbanos por WhatsApp. En Litigios estamos para asesorarle. WhatsApp 5899 7508. Los requisitos dependen de cada caso. La doble nacionalidad depende también de la ley del otro país. Imágenes referenciales.",
    orientation: "vertical",
    active: true,
  },
  {
    id: "traspaso-vehiculos",
    title: "Traspaso de vehículos",
    description: "Comience el 2027 con sus documentos en orden. Asesoría profesional para el traspaso de vehículos.",
    src: "/media/videos/04-traspaso-vehiculos-v1.mp4",
    poster: poster04,
    transcript: "Tiene las llaves, conduce su vehículo todos los días… pero ¿ya está a su nombre? Compró su vehículo, pero entre los gastos y las responsabilidades del año, dejó pendiente el traspaso. Aproveche su aguinaldo. En Litigios le asesoramos para realizar el traspaso y regularizar la documentación de su vehículo. Asesoría legal profesional y acompañamiento durante el proceso de traspaso. Comience el 2027 con sus documentos en orden. Escríbanos por WhatsApp y realice su traspaso con Litigios. WhatsApp 5899 7508. Los requisitos dependen de cada caso. Imágenes referenciales.",
    orientation: "vertical",
    active: true,
  },
  {
    id: "renovacion-arrendamientos",
    title: "Renovación de contratos de arrendamiento",
    description: "Un nuevo año, acuerdos claros. Asesoría para la renovación de contratos de arrendamiento.",
    src: "/media/videos/05-renovacion-arrendamientos-v1.mp4",
    poster: poster05,
    transcript: "Se termina el año… ¿también vence su contrato de arrendamiento? ¿Cambiará el precio del alquiler? ¿Qué condiciones tendrá la renovación? Dejar estos acuerdos sin aclarar puede generar inconvenientes. En Litigios le asesoramos para revisar y renovar su contrato de arrendamiento, estableciendo condiciones claras para ambas partes. Asesoría legal profesional para proteger sus intereses, tanto si es propietario como si es inquilino. Comience el 2027 con acuerdos claros y tranquilidad. Renueve su contrato de arrendamiento con Litigios. Escríbanos por WhatsApp. WhatsApp 5899 7508. Para propietarios e inquilinos. Imágenes referenciales.",
    orientation: "vertical",
    active: true,
  },
];

export const activeVideos = videos.filter(video => video.active);
