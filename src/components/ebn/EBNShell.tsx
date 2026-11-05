import { ReactNode, useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { EBN_LINKS, EBN_SOCIALS, EBN_THEME } from "@/lib/ebnLinks";
import { isEBNHubHost } from "@/lib/ebnHost";

const { DARK, GOLD } = EBN_THEME;

export const ebnHome = () => (isEBNHubHost() ? "/" : "/ebn");

/** Signed URLs for private ebn-media files; visitors only get files on published items. */
export function useEbnMedia(paths: (string | null | undefined)[]) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const key = paths.filter(Boolean).join("|");
  useEffect(() => {
    const list = paths.filter((p): p is string => !!p);
    if (!list.length) return;
    (async () => {
      // Admins (editing) sign directly; visitors go through the published-only signer.
      const direct = await supabase.storage.from("ebn-media").createSignedUrls(list, 60 * 60 * 6);
      const m: Record<string, string> = {};
      direct.data?.forEach((d) => { if (d.path && d.signedUrl) m[d.path] = d.signedUrl; });
      if (Object.keys(m).length < list.length) {
        const { data } = await supabase.functions.invoke("ebn-media-urls", { body: { paths: list.filter((p) => !m[p]) } });
        Object.assign(m, data?.urls ?? {});
      }
      setUrls(m);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return urls;
}

const NAV = [
  { to: "/ebn/agendas", label: "Agendas" },
  { to: "/ebn/events", label: "Events" },
  { to: "/ebn/photos", label: "Photos" },
  { to: "/ebn/history", label: "Our Story" },
  { to: "/ebn/tbar", label: "T-BAR" },
  { to: "/ebn/scholarship", label: "Scholarship" },
  { to: "/ebn/documents", label: "Bylaws & Notes" },
];

export function EBNNav() {
  return (
    <nav className="sticky top-0 z-30 border-b border-emerald-900 backdrop-blur" style={{ backgroundColor: `${DARK}ee` }}>
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link to={ebnHome()} className="text-sm font-extrabold uppercase tracking-wider" style={{ color: GOLD }}>
          Akron Canton EBN Affiliate
        </Link>
        <div className="flex flex-wrap gap-1 text-sm text-emerald-50">
          <NavLink to={ebnHome()} end
            className={({ isActive }) => `rounded-full px-3 py-1 font-semibold ${isActive ? "bg-emerald-800" : "hover:bg-emerald-900"}`}>
            Home
          </NavLink>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to}
              className={({ isActive }) => `rounded-full px-3 py-1 font-semibold ${isActive ? "bg-emerald-800" : "hover:bg-emerald-900"}`}>
              {n.label}
            </NavLink>
          ))}
          <NavLink to="/ebn/my-hub"
            className={({ isActive }) => `rounded-full border px-3 py-1 font-semibold ${isActive ? "bg-emerald-800" : "hover:bg-emerald-900"}`}
            style={{ borderColor: GOLD, color: GOLD }}>
            Member login
          </NavLink>
        </div>
      </div>
    </nav>
  );
}

export function EBNFooter() {
  const links = [
    { label: "Pay dues on Joinit", url: EBN_LINKS.dues },
    { label: "National EBN", url: EBN_LINKS.nationalEbn },
    { label: "Urban Scholarship Endowment", url: EBN_LINKS.scholarship },
    { label: "OU Bobcat Network group", url: EBN_LINKS.bobcatNetwork },
    ...EBN_SOCIALS,
  ].filter((l) => l.url);
  return (
    <footer className="border-t border-emerald-900 py-8 text-center text-sm text-emerald-300">
      <p className="font-bold" style={{ color: GOLD }}>Akron Canton EBN Affiliate</p>
      <div className="mt-3 flex flex-wrap justify-center gap-4">
        {links.map((l) => (
          <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-emerald-100">{l.label}</a>
        ))}
      </div>
      <p className="mt-4 text-xs">Ebony Bobcat Network, Ohio University Alumni Association. Questions? ebnakroncanton@gmail.com</p>
    </footer>
  );
}

export default function EBNShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-screen text-emerald-50" style={{ backgroundColor: DARK }}>
      <Helmet>
        <title>{`${title} | Akron Canton EBN Affiliate`}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <EBNNav />
      <main className="mx-auto max-w-5xl px-4 py-10">{children}</main>
      <EBNFooter />
    </div>
  );
}
