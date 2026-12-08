import { useCallback, useEffect, useRef, useState, type FocusEvent, type MutableRefObject } from "react";
import { createPortal, flushSync } from "react-dom";
import { ChevronLeft, ChevronRight, Maximize2, MessageCircle, Play, Volume2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { activeVideos, type FeaturedVideo } from "@/data/videos";

const whatsappUrl = (topic: string) =>
  `https://wa.me/50258997508?text=${encodeURIComponent(`Hola, vi ${topic} en su página y me gustaría recibir asesoría.`)}`;

interface PlayerProps {
  video: FeaturedVideo;
  expanded: boolean;
  playerRef: MutableRefObject<HTMLVideoElement | null>;
  onError: () => void;
  onVolume: (level: number) => void;
}

const VideoPlayer = ({ video, expanded, playerRef, onError, onVolume }: PlayerProps) => {
  // Al retirar el reproductor se detiene la reproducción y se cancela la descarga.
  const attach = useCallback((element: HTMLVideoElement | null) => {
    if (!element && playerRef.current) {
      playerRef.current.pause();
      playerRef.current.removeAttribute("src");
      playerRef.current.load();
    }
    playerRef.current = element;
  }, [playerRef]);

  const expandedSize = video.orientation === "vertical" ? "aspect-[9/16] h-[62vh]" : "aspect-video w-full";

  return (
    <video
      ref={attach}
      className={expanded ? `mx-auto max-w-full rounded-md bg-black ${expandedSize}` : "h-full w-full bg-black object-contain"}
      src={video.src}
      poster={video.poster}
      preload="none"
      controls
      playsInline
      disablePictureInPicture
      tabIndex={0}
      aria-label={video.title}
      onError={onError}
      onVolumeChange={event => onVolume(event.currentTarget.muted ? 0 : event.currentTarget.volume)}
    >
      {video.captions && <track kind="captions" src={video.captions} srcLang="es" label="Español" default />}
    </video>
  );
};

// iPhone y iPad ignoran el volumen por programa (solo botones físicos): allí no se muestra.
const canSetVolume = () => {
  const probe = document.createElement("video");
  probe.volume = 0.5;
  return probe.volume === 0.5;
};

// El control nativo oculta su barra de volumen en reproductores angostos.
const VolumeControl = ({ title, level, onChange }: { title: string; level: number; onChange: (level: number) => void }) => (
  <label className="flex min-w-0 flex-1 items-center gap-2">
    <Volume2 size={18} aria-hidden="true" className="shrink-0" />
    <input
      type="range"
      min={0}
      max={1}
      step={0.05}
      value={level}
      onChange={event => onChange(Number(event.target.value))}
      aria-label={`Volumen: ${title}`}
      aria-valuetext={`${Math.round(level * 100)} %`}
      className="w-full min-w-0 accent-gold"
    />
  </label>
);

const Unavailable = () => (
  <p role="alert" className="px-3 py-6 text-center text-sm">Este video no está disponible por el momento.</p>
);

interface CardProps {
  video: FeaturedVideo;
  active: boolean;
  onStart: () => void;
}

const VideoCard = ({ video, active, onStart }: CardProps) => {
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [volume, setVolume] = useState(1);
  const [adjustable, setAdjustable] = useState(false);
  const player = useRef<HTMLVideoElement | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const inlineSlot = useRef<HTMLDivElement | null>(null);
  const expandedRef = useRef(false);
  // Un único contenedor para el <video>: se mueve entre la tarjeta y el diálogo, así que
  // conserva el segundo, la pausa, el volumen y lo ya descargado. En el servidor no existe.
  const [host] = useState(() => {
    if (typeof document === "undefined") return null;
    const element = document.createElement("div");
    element.className = "contents";
    return element;
  });
  const attachInline = useCallback((slot: HTMLDivElement | null) => {
    inlineSlot.current = slot;
    if (slot && host) slot.appendChild(host);
  }, [host]);
  const expandedSlot = useCallback((slot: HTMLDivElement | null) => {
    if (slot && host) slot.appendChild(host);
  }, [host]);

  useEffect(() => {
    if (!active) setFailed(false);
  }, [active]);

  // Sin reproducción en segundo plano: pausa al ocultar la página o al perder de vista la tarjeta.
  useEffect(() => {
    if (!active) return;
    const pauseIfHidden = () => {
      if (document.hidden) player.current?.pause();
    };
    document.addEventListener("visibilitychange", pauseIfHidden);
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(entries => {
      const visible = entries[entries.length - 1]?.isIntersecting;
      if (!visible && !expandedRef.current && !document.fullscreenElement) player.current?.pause();
    });
    if (frame.current) observer?.observe(frame.current);
    return () => {
      document.removeEventListener("visibilitychange", pauseIfHidden);
      observer?.disconnect();
    };
  }, [active]);

  const start = () => {
    // play() debe ejecutarse dentro del mismo gesto (requisito de iPhone).
    flushSync(() => {
      setFailed(false);
      setVolume(1);
      setAdjustable(canSetVolume());
      onStart();
    });
    player.current?.focus({ preventScroll: true });
    player.current?.play()?.catch(() => {}); // Si el navegador lo impide, quedan los controles.
  };

  const changeExpanded = (open: boolean) => {
    // Devolver el reproductor antes de que el diálogo desaparezca.
    if (!open && host) inlineSlot.current?.appendChild(host);
    expandedRef.current = open;
    setExpanded(open);
  };

  const changeVolume = (level: number) => {
    setVolume(level);
    if (!player.current) return;
    player.current.volume = level;
    player.current.muted = level === 0;
  };
  const volumeControl = adjustable && !failed && <VolumeControl title={video.title} level={volume} onChange={changeVolume} />;

  const shape = video.orientation === "vertical" ? "aspect-[9/16]" : "aspect-video";
  const frameClass = `relative block w-full overflow-hidden rounded-lg border-2 border-gold bg-black shadow-xl ${shape}`;
  const poster = <img src={video.poster} alt="" loading="lazy" width={540} height={960} className="h-full w-full object-contain" />;

  return (
    <Dialog open={expanded} onOpenChange={changeExpanded}>
      <div ref={frame}>
        {active ? (
          <div className={frameClass}>
            {poster}
            <div ref={attachInline} className="absolute inset-0" />
            {failed && !expanded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-primary text-primary-foreground">
                <Unavailable />
                <button type="button" onClick={start} className="rounded-md border border-gold px-3 py-1.5 text-sm font-semibold text-gold">
                  Reintentar
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={start}
            aria-label={`Reproducir video: ${video.title}`}
            className={`group focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-gold-light ${frameClass}`}
          >
            {poster}
            {/* Abajo, para no tapar los textos de la miniatura. */}
            <span className="absolute inset-x-0 bottom-3 flex justify-center">
              <span className="rounded-full bg-gold p-3 text-primary shadow-lg transition-transform group-hover:scale-110">
                <Play size={24} fill="currentColor" />
              </span>
            </span>
          </button>
        )}
      </div>
      {active && host && !failed && createPortal(
        <VideoPlayer video={video} expanded={expanded} playerRef={player} onError={() => setFailed(true)} onVolume={setVolume} />,
        host,
      )}
      {/* Fuera del video, para no cubrir textos ni logotipos. */}
      {active && (
        <div className="mt-2 flex items-center justify-center gap-3 text-gold">
          {volumeControl}
          <DialogTrigger asChild>
            <button
              type="button"
              aria-label={`Expandir video: ${video.title}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-md border border-gold px-3 py-1.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
            >
              <Maximize2 size={16} />
              Expandir
            </button>
          </DialogTrigger>
        </div>
      )}
      <h3 className="mt-3 font-heading text-lg font-bold text-primary-foreground">{video.title}</h3>
      <p className="mt-1 text-sm text-primary-foreground/80">{video.description}</p>
      <DialogContent
        closeLabel="Cerrar video"
        // El <video> pertenece a la tarjeta en el árbol de React; tocarlo no es "salir" del diálogo.
        onInteractOutside={event => {
          if (host?.contains(event.target as Node)) event.preventDefault();
        }}
        className={`max-h-[95vh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg p-4 pt-12 ${video.orientation === "vertical" ? "max-w-md" : "max-w-3xl"}`}
      >
        <DialogTitle className="font-heading leading-snug">{video.title}</DialogTitle>
        <DialogDescription className="sr-only">{video.description}</DialogDescription>
        {failed ? <Unavailable /> : <div ref={expandedSlot} />}
        {volumeControl && <div className="flex text-primary">{volumeControl}</div>}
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
};

const VideosSection = ({ items = activeVideos }: { items?: FeaturedVideo[] }) => {
  const track = useRef<HTMLUListElement>(null);
  // Solo existe un reproductor a la vez: al iniciar otro, el anterior se retira.
  const [activeId, setActiveId] = useState<string | null>(null);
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
                <VideoCard video={video} active={video.id === activeId} onStart={() => setActiveId(video.id)} />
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
