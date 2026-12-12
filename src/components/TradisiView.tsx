import { useNavigate } from "@tanstack/react-router";
import {
  BaseEdge,
  Controls,
  Handle,
  MarkerType,
  Panel,
  Position,
  ReactFlow,
  useReactFlow,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PanelInspeksi, PanelRelasi, PanelSimpul, type Pilihan } from "@/components/PanelInspeksi";
import { RelSaringan } from "@/components/Saringan";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSaringan } from "@/hooks/use-saringan";
import {
  cariSimpul,
  formatTahun,
  gayaRelasi,
  JENIS,
  KELOMPOK,
  simpul,
  type Simpul,
} from "@/lib/peta";

const FIT = { padding: 0.04, minZoom: 0.2 };
const LEBAR_SIMPUL = 244;
const TINGGI_SIMPUL = 112;
const KOLOM = 310;
const BARIS = 180;
const KIRI = 220;

// Penempatan kartografis: urutan baris dan lajur dipilih agar garis relasi tidak saling menutupi.
const BARIS_TRADISI = [
  "filsafat_informasi",
  "klasik_modern_awal",
  "fenomenologi",
  "jejaring_relasional",
  "teknologi_dan_kekuasaan",
  "manajemen_teknologi",
];
const LAJUR: Record<string, number> = {
  floridi: 0,
  plato: 0,
  aristoteles: 1,
  bacon: 2,
  heidegger: 0,
  ihde: 1,
  verbeek: 2,
  latour: 2.6,
  winner: 0,
  feenberg: 1,
  rogers: 1,
  davis: 2,
};

function posisiSimpul(s: Simpul) {
  const lajur = LAJUR[s.id] ?? simpul.filter((x) => x.kelompok === s.kelompok).indexOf(s);
  return { lajur, baris: BARIS_TRADISI.indexOf(s.kelompok) };
}

type DataSimpul = Node<{
  nama: string;
  karya?: string;
  tahun?: string;
  redup?: boolean;
  aktif?: boolean;
}>;

const SISI = [Position.Top, Position.Right, Position.Bottom, Position.Left] as const;

function SimpulPemikir({ data }: NodeProps<DataSimpul>) {
  return (
    <div
      className={`simpul ${data.redup ? "redupkan" : ""} ${data.aktif ? "aktif" : ""}`}
      style={{ width: LEBAR_SIMPUL, height: TINGGI_SIMPUL }}
    >
      <span className="simpul-nama">{data.nama}</span>
      <em className="simpul-karya">{data.karya}</em>
      <span className="simpul-tahun angka">{data.tahun}</span>
      {SISI.map((sisi) => (
        <span key={sisi}>
          <Handle id={`s-${sisi}`} type="source" position={sisi} className="pegangan" />
          <Handle id={`t-${sisi}`} type="target" position={sisi} className="pegangan" />
        </span>
      ))}
    </div>
  );
}

function LabelTradisi({ data }: NodeProps<DataSimpul>) {
  return (
    <div className="label-tradisi" style={{ width: KIRI - 30, height: TINGGI_SIMPUL }}>
      {data.nama}
    </div>
  );
}

function GarisRelasi(props: EdgeProps) {
  const { id, sourceX, sourceY, targetX, targetY, data, style, markerEnd, label } = props;
  const { mendatar, lengkung } = data as { mendatar: boolean; lengkung: number };
  const [ax, ay] = mendatar
    ? [sourceX + (targetX - sourceX) / 3, sourceY + lengkung]
    : [sourceX + lengkung, (sourceY + targetY) / 2];
  const [bx, by] = mendatar
    ? [targetX - (targetX - sourceX) / 3, targetY + lengkung]
    : [targetX + lengkung, (sourceY + targetY) / 2];
  const path = `M ${sourceX} ${sourceY} C ${ax} ${ay}, ${bx} ${by}, ${targetX} ${targetY}`;
  // Titik tengah kurva Bezier kubik, untuk menempatkan label.
  const labelX = (sourceX + 3 * ax! + 3 * bx! + targetX) / 8;
  // Celah antarsimpul sebaris lebih sempit daripada teks label, sehingga label garis
  // lurus mendatar diletakkan di bawah kotak simpul.
  const lurus = mendatar && lengkung === 0;
  const labelY = lurus
    ? sourceY + TINGGI_SIMPUL / 2 + 16
    : (sourceY + 3 * ay! + 3 * by! + targetY) / 8;
  return (
    <BaseEdge
      id={id}
      path={path}
      interactionWidth={16}
      {...(style ? { style } : {})}
      {...(markerEnd ? { markerEnd } : {})}
      {...(label ? { label, labelX, labelY } : {})}
    />
  );
}

const nodeTypes = { pemikir: SimpulPemikir, tradisi: LabelTradisi };
const edgeTypes = { relasi: GarisRelasi };

function TombolPusat() {
  const { fitView } = useReactFlow();
  return (
    <Panel position="top-right">
      <button className="tombol" onClick={() => fitView(FIT)}>
        Pusatkan ulang
      </button>
    </Panel>
  );
}

/** Menentukan sisi sambungan dan kelengkungan; relasi ganda antara dua simpul dipisahkan. */
function rute(dari: Simpul, ke: Simpul, urutan: number, ganda: number) {
  const a = posisiSimpul(dari);
  const b = posisiSimpul(ke);
  const geser = ganda > 1 ? (urutan - (ganda - 1) / 2) * 44 : 0;
  if (a.baris === b.baris) {
    // Relasi kedua dan seterusnya antara pasangan yang sama dilewatkan lewat bawah simpul.
    if (urutan > 0) {
      return { s: Position.Bottom, t: Position.Bottom, mendatar: true, lengkung: 26 + 18 * urutan };
    }
    const bersebelahan = Math.abs(a.lajur - b.lajur) <= 1;
    const [s, t] = !bersebelahan
      ? [Position.Bottom, Position.Bottom]
      : a.lajur < b.lajur
        ? [Position.Right, Position.Left]
        : [Position.Left, Position.Right];
    return { s, t, mendatar: true, lengkung: bersebelahan ? 0 : 62 };
  }
  const naik = a.baris > b.baris;
  return {
    s: naik ? Position.Top : Position.Bottom,
    t: naik ? Position.Bottom : Position.Top,
    mendatar: false,
    lengkung: geser,
  };
}

export function TradisiView({ simpulAwal }: { simpulAwal: string }) {
  const navigate = useNavigate({ from: "/" });
  const ponsel = useIsMobile();
  const saringan = useSaringan();
  const { terlihat } = saringan;
  const [pilih, setPilih] = useState<Pilihan>(null);
  const tutup = useCallback(() => setPilih(null), []);

  // Tautan dari tampilan Per Pertanyaan: buka panel simpul sekali, lalu bersihkan parameter.
  useEffect(() => {
    if (simpulAwal && cariSimpul(simpulAwal)) {
      setPilih({ tipe: "simpul", id: simpulAwal });
      navigate({ search: (prev) => ({ ...prev, simpul: undefined }), replace: true });
    }
  }, [simpulAwal, navigate]);

  const sorot = useMemo(() => {
    if (!pilih) return null;
    if (pilih.tipe === "relasi") {
      const e = terlihat.find(({ i }) => i === pilih.idx);
      return e ? new Set([e.r.dari, e.r.ke]) : null;
    }
    const s = new Set([pilih.id]);
    terlihat.forEach(({ r }) => {
      if (r.dari === pilih.id) s.add(r.ke);
      if (r.ke === pilih.id) s.add(r.dari);
    });
    return s;
  }, [pilih, terlihat]);

  const nodes: DataSimpul[] = useMemo(
    () => [
      ...BARIS_TRADISI.map((k, baris) => ({
        id: `h-${k}`,
        type: "tradisi",
        position: { x: 0, y: baris * BARIS },
        selectable: false,
        focusable: false,
        data: { nama: KELOMPOK[k] ?? k },
      })),
      ...simpul.map((s) => {
        const { lajur, baris } = posisiSimpul(s);
        return {
          id: s.id,
          type: "pemikir",
          position: { x: KIRI + lajur * KOLOM, y: baris * BARIS },
          data: {
            nama: s.nama,
            karya: s.karya_rujukan.judul,
            tahun: formatTahun(s.karya_rujukan.tahun, s.karya_rujukan.perkiraan),
            redup: !!sorot && !sorot.has(s.id),
            aktif: pilih?.tipe === "simpul" && pilih.id === s.id,
          },
        };
      }),
    ],
    [sorot, pilih],
  );

  const edges: Edge[] = useMemo(() => {
    const pasangan = (r: { dari: string; ke: string }) => [r.dari, r.ke].sort().join("|");
    return terlihat.flatMap(({ r, i }) => {
      const dari = cariSimpul(r.dari);
      const ke = cariSimpul(r.ke);
      if (!dari || !ke) return [];
      const kembaran = terlihat.filter((x) => pasangan(x.r) === pasangan(r));
      const urutan = kembaran.findIndex((x) => x.i === i);
      const { s, t, mendatar, lengkung } = rute(dari, ke, urutan, kembaran.length);
      const { warna, putus } = gayaRelasi(r);
      const terkait =
        pilih?.tipe === "simpul" ? r.dari === pilih.id || r.ke === pilih.id : pilih?.idx === i;
      return [
        {
          id: `e${i}`,
          source: r.dari,
          target: r.ke,
          type: "relasi",
          sourceHandle: `s-${s}`,
          targetHandle: `t-${t}`,
          data: { mendatar, lengkung },
          ...(pilih && terkait ? { label: JENIS[r.jenis] ?? r.jenis, zIndex: 1 } : {}),
          ariaLabel: `${dari.nama} ${JENIS[r.jenis] ?? r.jenis} ${ke.nama}`,
          markerEnd: { type: MarkerType.ArrowClosed, color: warna, width: 18, height: 18 },
          style: {
            stroke: warna,
            strokeWidth: pilih && terkait ? 2.5 : 1.5,
            ...(putus ? { strokeDasharray: "7 5" } : {}),
            opacity: pilih && !terkait ? 0.14 : 1,
          },
        },
      ];
    });
  }, [terlihat, pilih]);

  return (
    <main className="bidang">
      <RelSaringan saringan={saringan} />
      <div className="kanvas">
        {ponsel ? (
          <div className="daftar-ponsel">
            {BARIS_TRADISI.map((k) => (
              <section key={k}>
                <h2 className="label-daftar">{KELOMPOK[k]}</h2>
                <ul>
                  {simpul
                    .filter((s) => s.kelompok === k)
                    .map((s) => (
                      <li key={s.id}>
                        <button onClick={() => setPilih({ tipe: "simpul", id: s.id })}>
                          <span className="simpul-nama">{s.nama}</span>
                          <em className="simpul-karya">{s.karya_rujukan.judul}</em>
                          <span className="simpul-tahun angka">
                            {formatTahun(s.karya_rujukan.tahun, s.karya_rujukan.perkiraan)}
                          </span>
                        </button>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            fitView
            fitViewOptions={FIT}
            minZoom={0.2}
            nodesDraggable={false}
            nodesConnectable={false}
            onNodeClick={(_, n) => !n.id.startsWith("h-") && setPilih({ tipe: "simpul", id: n.id })}
            onEdgeClick={(_, e) => setPilih({ tipe: "relasi", idx: Number(e.id.slice(1)) })}
            onPaneClick={tutup}
            proOptions={{ hideAttribution: true }}
          >
            <Controls showInteractive={false} showFitView={false} position="bottom-right" />
            <TombolPusat />
          </ReactFlow>
        )}
      </div>
      <PanelInspeksi onTutup={tutup}>
        {pilih?.tipe === "simpul" ? (
          <PanelSimpul id={pilih.id} onPilih={setPilih} />
        ) : pilih ? (
          <PanelRelasi idx={pilih.idx} />
        ) : null}
      </PanelInspeksi>
    </main>
  );
}
