import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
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

const open = (title: string) => {
  fireEvent.click(screen.getByRole("button", { name: `Reproducir video: ${title}` }));
  return screen.getByRole("dialog");
};

const stubMedia = () => ({
  pause: vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {}),
  load: vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {}),
});

afterEach(() => {
  cleanup(); // antes de restaurar los dobles de pause() y load()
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
    expect(container.querySelector("video")).toBeNull();
    expect(container.innerHTML).not.toContain(".mp4");
  });

  it("opens an accessible player without autoplay and releases it on close", () => {
    const { pause, load } = stubMedia();
    render(<VideosSection items={[video("a")]} />);
    const dialog = open("Título a");
    const player = dialog.querySelector("video")!;
    expect(player).toHaveAttribute("src", "/media/videos/a-v1.mp4");
    expect(player).toHaveAttribute("preload", "none");
    expect(player).toHaveAttribute("controls");
    expect(player).not.toHaveAttribute("autoplay");
    expect(within(dialog).getByRole("link", { name: /WhatsApp/ }).getAttribute("href")).toContain("wa.me/50258997508");

    fireEvent.click(within(dialog).getByRole("button", { name: "Cerrar video" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(pause).toHaveBeenCalled();
    expect(load).toHaveBeenCalled();
    expect(player).not.toHaveAttribute("src");
  });

  it("closes with Escape", () => {
    stubMedia();
    render(<VideosSection items={[video("a")]} />);
    fireEvent.keyDown(open("Título a"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("explains a missing or broken file", () => {
    stubMedia();
    render(<VideosSection items={[video("a")]} />);
    fireEvent.error(open("Título a").querySelector("video")!);
    expect(screen.getByRole("alert")).toHaveTextContent("no está disponible");
  });

  it("retries a failed video when the player is reopened", () => {
    stubMedia();
    render(<VideosSection items={[video("a")]} />);
    fireEvent.error(open("Título a").querySelector("video")!);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(open("Título a").querySelector("video")).toHaveAttribute("src", "/media/videos/a-v1.mp4");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("gives horizontal videos a wider player", () => {
    stubMedia();
    render(<VideosSection items={[{ ...video("a"), orientation: "horizontal" }]} />);
    const dialog = open("Título a");
    expect(dialog).toHaveClass("max-w-3xl");
    expect(dialog.querySelector("video")).toHaveClass("aspect-video", "w-full");
  });

  it("offers a text transcript for every published video", () => {
    stubMedia();
    for (const v of videos) expect(v.transcript?.length).toBeGreaterThan(200);
    render(<VideosSection items={[videos[0]]} />);
    expect(within(open(videos[0].title)).getByText("Ver transcripción")).toBeInTheDocument();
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
