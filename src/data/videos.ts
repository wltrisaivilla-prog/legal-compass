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
    orientation: "vertical",
    active: true,
  },
  {
    id: "autorizaciones-viaje",
    title: "Viaje con sus documentos en orden",
    description: "Que nada detenga sus vacaciones. Asesoría en cartas poder y autorizaciones de viaje para vehículos ajenos o alquilados, según corresponda.",
    src: "/media/videos/02-autorizaciones-viaje-v1.mp4",
    poster: poster02,
    orientation: "vertical",
    active: true,
  },
  {
    id: "nacionalidad-guatemalteca",
    title: "Nacionalidad guatemalteca",
    description: "¿Sus hijos nacieron en el extranjero? Asesoría para formalizar su nacionalidad guatemalteca.",
    src: "/media/videos/03-nacionalidad-guatemalteca-v1.mp4",
    poster: poster03,
    orientation: "vertical",
    active: true,
  },
  {
    id: "traspaso-vehiculos",
    title: "Traspaso de vehículos",
    description: "Comience el 2027 con sus documentos en orden. Asesoría profesional para el traspaso de vehículos.",
    src: "/media/videos/04-traspaso-vehiculos-v1.mp4",
    poster: poster04,
    orientation: "vertical",
    active: true,
  },
  {
    id: "renovacion-arrendamientos",
    title: "Renovación de contratos de arrendamiento",
    description: "Un nuevo año, acuerdos claros. Asesoría para la renovación de contratos de arrendamiento.",
    src: "/media/videos/05-renovacion-arrendamientos-v1.mp4",
    poster: poster05,
    orientation: "vertical",
    active: true,
  },
];

export const activeVideos = videos.filter(video => video.active);
