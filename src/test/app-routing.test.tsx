import {
  createMemoryHistory,
  createRouter,
  rootRouteId,
  RouterProvider,
} from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { relasi, simpul } from "@/lib/peta";
import { pertanyaan } from "@/lib/pertanyaan";
import { routeTree } from "@/routeTree.gen";

afterEach(cleanup);

async function renderAt(url: string) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [url] }),
  });
  await router.load();
  render(<RouterProvider router={router} />);
  return within(await screen.findByRole("complementary", { name: "Panel inspeksi" }));
}

describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree });

    expect(router.matchRoutes("/").at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("II. Per Pertanyaan", () => {
  it("menampilkan sumber dan alasan tafsiran pada panel inspeksi", async () => {
    const panel = await renderAt("/?tampilan=pertanyaan");
    const q = pertanyaan[0]!;
    expect(screen.getByRole("heading", { level: 2, name: q.teks })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "II. Per Pertanyaan" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const tafsiran = q.posisi.find((p) => p.kategori === "tafsiran")!;
    const nama = simpul.find((s) => s.id === tafsiran.pemikir)!.nama;
    const kartu = screen.getByRole("heading", { level: 4, name: nama }).closest("article")!;
    fireEvent.click(within(kartu).getByRole("button", { name: /Periksa sumber/ }));

    expect(panel.getByText("Alasan tafsiran")).toBeInTheDocument();
    for (const s of tafsiran.sumber) {
      expect(panel.getByRole("link", { name: s.judul })).toHaveAttribute("href", s.url);
    }
    fireEvent.click(panel.getByRole("button", { name: "Tutup" }));
    expect(panel.queryByText("Alasan tafsiran")).not.toBeInTheDocument();
  });
});

describe("III. Garis Waktu", () => {
  const busur = () =>
    within(
      screen.getByRole("group", { name: "Relasi antar karya pada garis waktu" }),
    ).queryAllByRole("button");

  it("menggambar satu busur per relasi dan menyaring relasi tematik", async () => {
    const panel = await renderAt("/?tampilan=waktu");
    expect(busur()).toHaveLength(relasi.length);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Rogers kaitan tematik Andrew Feenberg".replace("Rogers", "Everett Rogers"),
      }),
    );
    expect(panel.getByText("Tematik: tafsiran penyusun")).toBeInTheDocument();
    expect(panel.getByText("Alasan tafsiran")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("checkbox", { name: "Tampilkan relasi tematik" }));
    expect(busur()).toHaveLength(relasi.filter((r) => r.kategori === "tekstual").length);
  });
});
