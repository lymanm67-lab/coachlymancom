import { Printer } from "lucide-react";
import { EBN_THEME } from "@/lib/ebnLinks";
import { printEbnPage } from "@/lib/ebnPrint";

const { GOLD } = EBN_THEME;

/** "Print this page" button; prints on white paper with every section opened. */
export default function EBNPrintButton() {
  return (
    <button type="button" onClick={() => void printEbnPage()}
      className="ebn-no-print inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition hover:-translate-y-0.5"
      style={{ borderColor: `${GOLD}66`, color: GOLD }}>
      <Printer className="h-4 w-4" /> Print this page
    </button>
  );
}
