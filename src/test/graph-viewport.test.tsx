import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useEffect, type ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";

import { relasi, simpul } from "@/lib/peta";

type Sisi = { id: string; style: { stroke: string; strokeDasharray?: string } };

const { fitView, kanvas } = vi.hoisted(() => ({
  fitView: vi.fn(),
  kanvas: { edges: [] as Sisi[], nodes: [] as { id: string }[] },
}));
vi.mock("@xyflow/react", () => ({
  ReactFlow: ({
    children,
    nodes,
    edges,
    onNodeClick,
    onEdgeClick,
  }: {
    children: ReactNode;
    nodes: { id: string }[];
    edges: Sisi[];
    onNodeClick: (event: unknown, node: { id: string }) => void;
    onEdgeClick: (event: unknown, edge: { id: string }) => void;
  }) => {
    useEffect(() => {
      fitView();
    }, []);
    kanvas.nodes = nodes;
    kanvas.edges = edges;
    return (
      <div>
        {children}
        <button onClick={() => onNodeClick(null, { id: "aristoteles" })}>Pilih pemikir uji</button>
        <button onClick={() => onEdgeClick(null, { id: "e0" })}>Pilih relasi uji</button>
      </div>
    );
  },
  Panel: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Controls: () => null,
  Handle: () => null,
  BaseEdge: () => null,
  MarkerType: { ArrowClosed: "arrowclosed" },
  Position: { Top: "top", Right: "right", Bottom: "bottom", Left: "left" },
  useReactFlow: () => ({ fitView }),
}));

import { routeTree } from "@/routeTree.gen";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

// Index membaca tab aktif dari query string, jadi ia harus dirender lewat router.
async function renderAt(url = "/") {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [url] }),
  });
  await router.load();
  render(<RouterProvider router={router} />);
  return within(await screen.findByRole("complementary", { name: "Panel inspeksi" }));
}

it("fits only on initial load and explicit recenter, never on selection or panel close", async () => {
  const panel = await renderAt();
  const pilihPemikir = await screen.findByRole("button", { name: "Pilih pemikir uji" });
  expect(fitView).toHaveBeenCalledTimes(1);
  fireEvent.click(pilihPemikir);
  expect(panel.getByRole("heading", { name: "Aristoteles" })).toBeInTheDocument();
  expect(fitView).toHaveBeenCalledTimes(1);
  fireEvent.click(panel.getByRole("button", { name: "Tutup" }));
  expect(fitView).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button", { name: "Pilih relasi uji" }));
  expect(panel.getByRole("link", { name: relasi[0]!.sumber[0]!.judul })).toBeInTheDocument();
  expect(fitView).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole("button", { name: "Pusatkan ulang" }));
  expect(fitView).toHaveBeenCalledTimes(2);
});

it("membedakan relasi tekstual dan tematik lewat warna dan bentuk garis", async () => {
  await renderAt();
  expect(kanvas.nodes.filter((n) => !n.id.startsWith("h-"))).toHaveLength(simpul.length);
  expect(kanvas.edges).toHaveLength(relasi.length);
  for (const e of kanvas.edges) {
    const r = relasi[Number(e.id.slice(1))]!;
    const sienna = r.kategori === "tematik" || r.jenis === "mengkritik";
    expect(e.style.stroke).toBe(sienna ? "var(--sienna)" : "var(--pine)");
    expect(Boolean(e.style.strokeDasharray)).toBe(r.kategori === "tematik");
  }
  fireEvent.click(screen.getByRole("button", { name: /^mengkritik/ }));
  expect(kanvas.edges).toHaveLength(relasi.filter((r) => r.jenis !== "mengkritik").length);
});

it("membuka panel pemikir dari parameter alamat", async () => {
  const panel = await renderAt("/?tampilan=tradisi&simpul=heidegger");
  expect(await panel.findByRole("heading", { name: "Martin Heidegger" })).toBeInTheDocument();
});
