import "server-only";
import path from "node:path";
import { Document, Font, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";
import type { BusinessDetails } from "../db/schema";

/**
 * Shared PDF layout: US Letter, embedded Instrument Sans with the Newsreader wordmark
 * (the site's two faces, nothing else), selectable text, a header repeated on every
 * page and page numbers. Rows never split across pages.
 */

const dir = path.join(process.cwd(), "src/server/pdf/fonts");
let registered = false;
function registerFonts() {
  if (registered) return;
  Font.register({
    family: "Instrument Sans",
    fonts: [
      { src: path.join(dir, "InstrumentSans-Regular.ttf"), fontWeight: 400 },
      { src: path.join(dir, "InstrumentSans-Medium.ttf"), fontWeight: 560 as 500 },
    ],
  });
  Font.register({ family: "Newsreader", src: path.join(dir, "Newsreader-Regular.ttf") });
  Font.registerHyphenationCallback((w) => [w]);
  registered = true;
}

export const INK = "#292A28";
export const MUTED = "#5F615B";
export const LINE = "#DAD9D3";

export const st = StyleSheet.create({
  page: { fontFamily: "Instrument Sans", fontSize: 9.5, color: INK, paddingTop: 96, paddingBottom: 64, paddingHorizontal: 54, lineHeight: 1.4 },
  header: { position: "absolute", top: 36, left: 54, right: 54, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", borderBottomWidth: 0.75, borderBottomColor: LINE, paddingBottom: 10 },
  wordmark: { fontFamily: "Newsreader", fontSize: 20, letterSpacing: -0.3 },
  descriptor: { fontSize: 8.5, color: MUTED, marginTop: 4 },
  headRight: { textAlign: "right", fontSize: 9, color: MUTED },
  footer: { position: "absolute", bottom: 30, left: 54, right: 54, flexDirection: "row", justifyContent: "space-between", fontSize: 8, color: MUTED },
  title: { fontSize: 20, fontWeight: 560 as 500, marginBottom: 14 },
  h2: { fontSize: 11, fontWeight: 560 as 500, marginBottom: 6, marginTop: 18 },
  label: { fontSize: 8.5, color: MUTED, marginBottom: 2 },
  muted: { color: MUTED },
  strong: { fontWeight: 560 as 500 },
  meta: { flexDirection: "row", gap: 28, marginBottom: 20 },
  tableHead: { flexDirection: "row", borderBottomWidth: 0.75, borderBottomColor: INK, paddingBottom: 4, fontSize: 8.5, color: MUTED },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: LINE, paddingVertical: 6 },
  num: { textAlign: "right" },
  totals: { marginTop: 10, marginLeft: "auto", width: 230 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  dueRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, marginTop: 4, borderTopWidth: 0.75, borderTopColor: INK, fontWeight: 560 as 500, fontSize: 11 },
  note: { marginTop: 22, maxWidth: 400 },
});

export function Letter({ title, docLabel, business, children }: { title: string; docLabel: string; business: BusinessDetails; children: ReactNode }) {
  registerFonts();
  return (
    <Document title={title} author={business.name} creator={business.name} producer={business.name} language="en-US">
      <Page size="LETTER" style={st.page}>
        <View style={st.header} fixed>
          <View>
            <Text style={st.wordmark}>{business.name}</Text>
            <Text style={st.descriptor}>{business.descriptor}</Text>
          </View>
          <Text style={st.headRight}>{docLabel}</Text>
        </View>
        {children}
        <View style={st.footer} fixed>
          <Text>{[business.email, business.phone, business.website].filter(Boolean).join("  ·  ")}</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View>
      <Text style={st.label}>{label}</Text>
      <Text>{children}</Text>
    </View>
  );
}

export function Lines({ items }: { items: (string | null | undefined)[] }) {
  return (
    <>
      {items.filter(Boolean).map((l, i) => (
        <Text key={i}>{l}</Text>
      ))}
    </>
  );
}
