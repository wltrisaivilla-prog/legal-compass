import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import VideosSection from "@/components/VideosSection";
import { videos, type FeaturedVideo } from "@/data/videos";

const video = (id: string): FeaturedVideo => ({
  id,
  title: `Título ${id}`,
  description: `Descripción ${id}`,
  src: `/media/videos/${id}-v1.mp4`,
  poster: `/assets/${id}.jpg`,
  orientation: "vertical",
  active: true,
});

const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const play = (id: string) => press(`Reproducir video: Título ${id}`);
const expand = (id: string) => {
  press(`Expandir video: Título ${id}`);
  return screen.getByRole("dialog");
};
const closeDialog = () => press("Cerrar video");
const players = () => document.querySelectorAll("video");

let media: Record<"play" | "pause" | "load", ReturnType<typeof vi.spyOn>>;

beforeEach(() => {
  media = {
    play: vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve()),
    pause: vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {}),
    load: vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {}),
  };
});

afterEach(() => {
  cleanup(); // antes de restaurar los dobles de play(), pause() y load()
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.doUnmock("@/data/videos");
});

describe("videos destacados", () => {
  it("publishes the five requested videos in order with versioned files", () => {
    expect(videos.map(v => v.title)).toEqual([
      "Si toma, no maneje",
      "Viaje con sus documentos en orden",
      "Nacionalidad guatemalteca",
      "Traspaso de vehículos",
      "Renovación de contratos de arrendamiento",
    ]);
    for (const v of videos) expect(v.src).toMatch(/^\/media\/videos\/0\d-[a-z-]+-v\d+\.mp4$/);
  });

  it("renders nothing without videos", () => {
    const { container } = render(<VideosSection items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it.each([1, 2, 5])("lays out %i videos in order without any video element", count => {
    const items = ["e", "a", "d", "b", "c"].slice(0, count).map(video);
    const { container } = render(<VideosSection items={items} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Videos destacados");
    expect(screen.getAllByRole("heading", { level: 3 }).map(h => h.textContent)).toEqual(items.map(i => i.title));
    expect(screen.getByRole("list").classList.contains("overflow-x-auto")).toBe(count > 2);
    expect(players()).toHaveLength(0);
    expect(container.innerHTML).not.toContain(".mp4");
    expect(screen.queryByRole("button", { name: /Expandir/ })).toBeNull();
  });

  it("prerenders without video elements or MP4 addresses", () => {
    const html = renderToString(<VideosSection />);
    expect(html).toContain("Videos destacados");
    expect(html).not.toContain("<video");
    expect(html).not.toContain(".mp4");
  });

  it("plays inside the card without opening the dialog", () => {
    render(<VideosSection items={[video("a")]} />);
    play("a");
    const [player] = players();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("listitem")).toContainElement(player);
    expect(player).toHaveAttribute("src", "/media/videos/a-v1.mp4");
    expect(player).toHaveAttribute("controls");
    expect(player).toHaveAttribute("playsinline");
    expect(player).not.toHaveAttribute("autoplay");
    expect(player).toHaveClass("object-contain");
    expect(player).toHaveFocus();
    expect(media.play).toHaveBeenCalledTimes(1);
  });

  it("moves the same player to the dialog and back, keeping position and pause state", async () => {
    render(<VideosSection items={[video("a")]} />);
    play("a");
    const [player] = players();
    player.currentTime = 12.5;

    const dialog = expand("a");
    expect(players()).toHaveLength(1);
    expect(dialog).toContainElement(player);
    expect(player.currentTime).toBe(12.5);
    expect(within(dialog).getByRole("heading", { name: "Título a" })).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: /WhatsApp/ }).getAttribute("href")).toContain("wa.me/50258997508");

    player.currentTime = 20;
    closeDialog();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(players()).toHaveLength(1);
    expect(screen.getByRole("listitem")).toContainElement(player);
    expect(player.currentTime).toBe(20);
    expect(player).toHaveAttribute("src");
    // Cambiar de vista no vuelve a reproducir, pausar ni recargar.
    expect(media.play).toHaveBeenCalledTimes(1);
    expect(media.pause).not.toHaveBeenCalled();
    expect(media.load).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByRole("button", { name: "Expandir video: Título a" })).toHaveFocus());
  });

  it("closes with Escape and stays open when the expanded video is touched", async () => {
    render(<VideosSection items={[video("a")]} />);
    play("a");
    const dialog = expand("a");
    await act(() => new Promise(resolve => setTimeout(resolve, 5))); // Radix escucha tras un tick
    fireEvent.pointerDown(players()[0]);
    fireEvent.click(players()[0]);
    expect(screen.getByRole("dialog")).toBe(dialog);
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("listitem")).toContainElement(players()[0]);
  });

  it("controls the volume in the card and keeps it when expanded", () => {
    render(<VideosSection items={[video("a")]} />);
    play("a");
    const [player] = players();
    const slider = () => screen.getByRole("slider", { name: "Volumen: Título a" });
    fireEvent.change(slider(), { target: { value: "0.4" } });
    expect(player.volume).toBe(0.4);
    expect(player.muted).toBe(false);

    expand("a");
    expect(slider()).toHaveValue("0.4");
    fireEvent.change(slider(), { target: { value: "0" } });
    expect(player.muted).toBe(true);
    closeDialog();
    expect(slider()).toHaveValue("0");
  });

  it("hides the volume slider where the browser ignores it (iPhone)", () => {
    vi.spyOn(HTMLMediaElement.prototype, "volume", "get").mockReturnValue(1);
    render(<VideosSection items={[video("a")]} />);
    play("a");
    expect(screen.queryByRole("slider")).toBeNull();
    expect(screen.getByRole("button", { name: "Expandir video: Título a" })).toBeInTheDocument();
  });

  it("keeps a single player and releases the previous one", () => {
    render(<VideosSection items={[video("a"), video("b")]} />);
    play("a");
    const [first] = players();
    play("b");
    expect(players()).toHaveLength(1);
    expect(players()[0]).toHaveAttribute("src", "/media/videos/b-v1.mp4");
    expect(first).not.toHaveAttribute("src");
    expect(media.pause).toHaveBeenCalled();
    expect(media.load).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Reproducir video: Título a" })).toBeInTheDocument();
  });

  it("pauses when the page is hidden", () => {
    render(<VideosSection items={[video("a")]} />);
    play("a");
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    expect(media.pause).toHaveBeenCalled();
  });

  it("pauses when the card leaves the screen, but not while expanded", () => {
    let notify: (visible: boolean) => void = () => {};
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        notify = visible => callback([{ isIntersecting: visible }]);
      }
      observe() {}
      disconnect() {}
    });
    render(<VideosSection items={[video("a")]} />);
    play("a");
    expand("a");
    notify(false);
    expect(media.pause).not.toHaveBeenCalled();
    closeDialog();
    notify(false);
    expect(media.pause).toHaveBeenCalledTimes(1);
  });

  it("releases the player when the section is removed", () => {
    const { unmount } = render(<VideosSection items={[video("a")]} />);
    play("a");
    const [player] = players();
    unmount();
    expect(player).not.toHaveAttribute("src");
  });

  it("keeps the controls if the browser refuses to start", async () => {
    media.play.mockImplementation(() => Promise.reject(new DOMException("no", "NotAllowedError")));
    render(<VideosSection items={[video("a")]} />);
    play("a");
    await act(async () => {});
    expect(players()[0]).toHaveAttribute("controls");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("explains a broken file in the card and in the dialog, and allows a retry", () => {
    render(<VideosSection items={[video("a")]} />);
    play("a");
    fireEvent.error(players()[0]);
    expect(screen.getByRole("alert")).toHaveTextContent("no está disponible");
    expect(players()).toHaveLength(0);

    expect(within(expand("a")).getByRole("alert")).toHaveTextContent("no está disponible");
    closeDialog();

    press("Reintentar");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(players()[0]).toHaveAttribute("src", "/media/videos/a-v1.mp4");
    expect(media.play).toHaveBeenCalledTimes(2);
  });

  it("gives horizontal videos a wider player", () => {
    render(<VideosSection items={[{ ...video("a"), orientation: "horizontal" }]} />);
    play("a");
    expect(expand("a")).toHaveClass("max-w-3xl");
    expect(players()[0]).toHaveClass("aspect-video", "w-full");
  });

  it("offers a text transcript for every published video", () => {
    for (const v of videos) expect(v.transcript?.length).toBeGreaterThan(200);
    render(<VideosSection items={[videos[0]]} />);
    press(`Reproducir video: ${videos[0].title}`);
    press(`Expandir video: ${videos[0].title}`);
    expect(within(screen.getByRole("dialog")).getByText("Ver transcripción")).toBeInTheDocument();
  });

  it("hides the mobile shortcut when no video is active", async () => {
    vi.resetModules();
    vi.doMock("@/data/videos", () => ({ activeVideos: [] }));
    vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
    const { default: Banner } = await import("@/components/WelcomeBanner");
    render(<MemoryRouter><Banner /></MemoryRouter>);
    expect(screen.queryByRole("link", { name: /videos destacados/i })).toBeNull();
  });
});
