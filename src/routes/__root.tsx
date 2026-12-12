import {
  ClientOnly,
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <main className="galat">
      <h1>Halaman tidak ditemukan</h1>
      <p>Alamat yang diminta tidak tersedia pada situs ini.</p>
      <Link to="/" search={{}} className="tombol">
        Buka peta
      </Link>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <main className="galat">
      <h1>Halaman gagal dimuat</h1>
      <p>Terjadi galat saat menampilkan halaman. Muat ulang untuk mencoba kembali.</p>
      <button
        className="tombol"
        onClick={() => {
          router.invalidate();
          reset();
        }}
      >
        Muat ulang
      </button>
    </main>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Peta Pemikiran Filsafat Teknologi" },
      { name: "author", content: "M. Badaruddin" },
      { name: "theme-color", content: "#F8F6F1" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: `${import.meta.env.BASE_URL}favicon.svg`, type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

// Shell SPA statis tidak memuat isi halaman; isi dirender setelah hidrasi agar keduanya identik.
function RootComponent() {
  return (
    <ClientOnly>
      <Outlet />
    </ClientOnly>
  );
}

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
