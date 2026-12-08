import { useCallback, useEffect, useRef, useState, type FocusEvent } from "react";
import { ChevronLeft, ChevronRight, MessageCircle, Play } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { activeVideos, type FeaturedVideo } from "@/data/videos";

const whatsappUrl = (topic: string) =>
  `https://wa.me/50258997508?text=${encodeURIComponent(`Hola, vi ${topic} en su página y me gustaría recibir asesoría.`)}`;

const VideoPlayer = ({ video }: { video: FeaturedVideo }) => {
  const [failed, setFailed] = useState(false);
  const player = useRef<HTMLVideoElement | null>(null);

  // Al cerrar el diálogo se detiene la reproducción y se cancela la descarga.
  const attach = useCallback((element: HTMLVideoElement | null) => {
    if (!element && player.current) {
      player.current.pause();
      player.current.removeAttribute("src");
      player.current.load();
    }
    player.current = element;
  }, []);

  if (failed) {
    return <p role="alert" className="py-10 text-center text-sm">Este video no está disponible por el momento.</p>;
  }

  return (
    <video
      ref={attach}
      className={`mx-auto max-w-full rounded-md bg-black ${video.orientation === "vertical" ? "aspect-[9/16] h-[62vh]" : "aspect-video w-full"}`}
      src={video.src}
      poster={video.poster}
      preload="none"
      controls
      playsInline
      aria-label={video.title}
      onError={() => setFailed(true)}
    >
      {video.captions && <track kind="captions" src={video.captions} srcLang="es" label="Español" default />}
    </video>
  );
};

const VideoCard = ({ video }: { video: FeaturedVideo }) => (
  <Dialog>
    <DialogTrigger asChild>
      <button
        type="button"
        aria-label={`Reproducir video: ${video.title}`}
        className={`group relative block w-full overflow-hidden rounded-lg border-2 border-gold bg-black shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-gold-light ${video.orientation === "vertical" ? "aspect-[9/16]" : "aspect-video"}`}
      >
        <img src={video.poster} alt="" loading="lazy" width={540} height={960} className="h-full w-full object-contain" />
        {/* Abajo, para no tapar los textos de la miniatura. */}
        <span className="absolute inset-x-0 bottom-3 flex justify-center">
          <span className="rounded-full bg-gold p-3 text-primary shadow-lg transition-transform group-hover:scale-110">
            <Play size={24} fill="currentColor" />
          </span>
        </span>
      </button>
    </DialogTrigger>
    <h3 className="mt-3 font-heading text-lg font-bold text-primary-foreground">{video.title}</h3>
    <p className="mt-1 text-sm text-primary-foreground/80">{video.description}</p>
    <DialogContent closeLabel="Cerrar video" className={`max-h-[95vh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg p-4 pt-12 ${video.orientation === "vertical" ? "max-w-md" : "max-w-3xl"}`}>
      <DialogTitle className="font-heading leading-snug">{video.title}</DialogTitle>
      <DialogDescription className="sr-only">{video.description}</DialogDescription>
      <VideoPlayer video={video} />
      {video.transcript && (
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold">Ver transcripción</summary>
          <p className="mt-2 text-muted-foreground">{video.transcript}</p>
        </details>
      )}
      <a
        data-event="whatsapp_click"
        href={whatsappUrl(`el video "${video.title}"`)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-gold inline-flex items-center justify-center gap-2"
      >
        <MessageCircle size={20} />
        Asesoría por WhatsApp
      </a>
    </DialogContent>
  </Dialog>
);

const VideosSection = ({ items = activeVideos }: { items?: FeaturedVideo[] }) => {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ previous: false, next: false });
  const carousel = items.length > 2;

  const updateEdges = useCallback(() => {
    const list = track.current;
    if (!list) return;
    setEdges({
      previous: list.scrollLeft > 4,
      next: list.scrollLeft + list.clientWidth < list.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [updateEdges, items.length]);

  if (items.length === 0) return null;

  const move = (direction: number) =>
    track.current?.scrollBy({ left: direction * track.current.clientWidth * 0.8, behavior: "smooth" });

  // Con teclado, una tarjeta cortada por el borde debe quedar completa a la vista.
  const revealFocused = (event: FocusEvent<HTMLUListElement>) => {
    const card = event.target.closest("li");
    const list = track.current;
    if (!card || !list) return;
    const item = card.getBoundingClientRect();
    const view = list.getBoundingClientRect();
    const offset = item.right > view.right ? item.right - view.right : Math.min(item.left - view.left, 0);
    if (offset) list.scrollBy({ left: offset, behavior: "smooth" });
  };

  // 1 o 2 videos: centrados. 3 o más: carrusel manual en todos los tamaños.
  const layout = carousel
    ? "flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
    : "flex flex-col items-center gap-8 sm:flex-row sm:items-start sm:justify-center";

  return (
    <section id="videos-destacados" aria-labelledby="videos-destacados-titulo" className="section-padding scroll-mt-16 bg-primary">
      <div className="container mx-auto text-center">
        <h2 id="videos-destacados-titulo" className="font-heading text-3xl md:text-4xl italic font-bold text-primary-foreground">
          Videos destacados
        </h2>
        <div className="gold-underline mb-10" />

        <ul ref={track} onScroll={updateEdges} onFocus={revealFocused} className={layout}>
          {items.map(video => {
            const size = video.orientation === "horizontal"
              ? "w-full max-w-xl"
              : carousel ? "w-[72%] max-w-[270px] sm:w-[270px]" : "w-full max-w-[300px]";
            return (
              <li key={video.id} className={`${size} ${carousel ? "shrink-0 snap-start" : ""}`}>
                <VideoCard video={video} />
              </li>
            );
          })}
        </ul>

        {(edges.previous || edges.next) && (
          <div className="mt-4 flex justify-center gap-4">
            <button type="button" onClick={() => move(-1)} disabled={!edges.previous} aria-label="Videos anteriores" className="rounded-full border-2 border-gold p-2 text-gold disabled:opacity-40">
              <ChevronLeft size={24} />
            </button>
            <button type="button" onClick={() => move(1)} disabled={!edges.next} aria-label="Videos siguientes" className="rounded-full border-2 border-gold p-2 text-gold disabled:opacity-40">
              <ChevronRight size={24} />
            </button>
          </div>
        )}

        <a
          data-event="whatsapp_click"
          href={whatsappUrl("sus videos")}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold mt-8 inline-flex items-center gap-2"
        >
          <MessageCircle size={20} />
          Asesoría por WhatsApp
        </a>
      </div>
    </section>
  );
};

export default VideosSection;
