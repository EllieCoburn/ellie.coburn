import "server-only";
import { renderToBuffer, Text, View } from "@react-pdf/renderer";
import type { BusinessDetails, InvoiceSnapshot } from "../db/schema";
import { formatQuantity, formatUsd } from "../core/money";
import { formatDate, formatPeriod } from "../core/time";
import { Field, Letter, Lines, st } from "./kit";

const COLS = { date: 62, desc: 0, qty: 52, rate: 64, amount: 72 };

/** The original issued invoice, rendered once from its snapshot. */
function InvoiceDoc({ s }: { s: InvoiceSnapshot }) {
  const period =
    s.periodStart || s.periodEnd
      ? formatPeriod(s.periodStart, s.periodEnd)
      : null;
  return (
    <Letter
      title={`Invoice ${s.number}`}
      docLabel={`Invoice ${s.number}`}
      business={s.business}
    >
      <Text style={st.title}>
        {s.kind === "advance" ? "Prepaid Arrangement Invoice" : "Invoice"}
      </Text>
      <View style={st.meta}>
        <View style={{ flex: 1.3 }}>
          <Text style={st.label}>Billed to</Text>
          <Text style={st.strong}>{s.billedTo.name}</Text>
          <Lines items={s.billedTo.lines} />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Invoice number">{s.number}</Field>
          <View style={{ height: 6 }} />
          <Field label="Issue date">{formatDate(s.issueDate)}</Field>
        </View>
        <View style={{ flex: 1 }}>
          {s.dueDate ? (
            <Field label="Due date">{formatDate(s.dueDate)}</Field>
          ) : null}
          {period ? (
            <>
              <View style={{ height: 6 }} />
              <Field label="Service period">{period}</Field>
            </>
          ) : null}
        </View>
      </View>

      <View>
        <View style={st.tableHead} fixed>
          <Text style={{ width: COLS.date }}>Date</Text>
          <Text style={{ flex: 1 }}>Description</Text>
          <Text style={[st.num, { width: COLS.qty }]}>Qty</Text>
          <Text style={[st.num, { width: COLS.rate }]}>Rate</Text>
          <Text style={[st.num, { width: COLS.amount }]}>Amount</Text>
        </View>
        {s.lines.map((l, i) => (
          <View key={i} style={st.row} wrap={false}>
            <Text style={{ width: COLS.date }}>
              {l.serviceDate ? formatDate(l.serviceDate, "short") : ""}
            </Text>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text>{l.description}</Text>
              {l.detail ? <Text style={st.muted}>{l.detail}</Text> : null}
            </View>
            <Text style={[st.num, { width: COLS.qty }]}>
              {l.quantityMilli != null ? formatQuantity(l.quantityMilli) : ""}
            </Text>
            <Text style={[st.num, { width: COLS.rate }]}>
              {l.rateCents != null
                ? `${formatUsd(l.rateCents)}${l.unitLabel ? `/${l.unitLabel === "hour" ? "hr" : l.unitLabel}` : ""}`
                : ""}
            </Text>
            <Text style={[st.num, { width: COLS.amount }]}>
              {formatUsd(l.amountCents)}
            </Text>
          </View>
        ))}
      </View>

      <View style={st.totals} wrap={false}>
        <Row label="Subtotal" value={formatUsd(s.subtotalCents)} />
        {s.discountCents ? (
          <Row label="Discounts" value={formatUsd(-s.discountCents)} />
        ) : null}
        <Row label="Total" value={formatUsd(s.totalCents)} />
        {s.creditAppliedCents ? (
          <Row
            label="Prepaid credit applied"
            value={formatUsd(-s.creditAppliedCents)}
          />
        ) : null}
        <View style={st.dueRow}>
          <Text>Amount due</Text>
          <Text>{formatUsd(s.amountDueCents)}</Text>
        </View>
        {s.creditBalanceAfterCents != null ? (
          <Text style={[st.muted, { marginTop: 4 }]}>
            Prepaid credit remaining: {formatUsd(s.creditBalanceAfterCents)}
          </Text>
        ) : null}
        {s.amountDueCents === 0 ? (
          <Text style={[st.muted, { marginTop: 4 }]}>
            No payment is required.
          </Text>
        ) : null}
      </View>

      {s.message ? (
        <View style={st.note} wrap={false}>
          <Text>{s.message}</Text>
        </View>
      ) : null}
      {s.paymentInstructions && s.amountDueCents > 0 ? (
        <View style={st.note} wrap={false}>
          <Text style={st.label}>Payment</Text>
          <Text>{s.paymentInstructions}</Text>
        </View>
      ) : null}
    </Letter>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={st.totalRow}>
      <Text style={st.muted}>{label}</Text>
      <Text>{value}</Text>
    </View>
  );
}

export interface ReceiptData {
  business: BusinessDetails;
  receiptNumber: string;
  familyName: string;
  receivedOn: string;
  amountCents: number;
  method: string;
  reference: string | null;
  appliedTo: { number: string; amountCents: number }[];
  toCreditCents: number;
  refundedCents: number;
}

function ReceiptDoc({ r }: { r: ReceiptData }) {
  return (
    <Letter
      title={`Receipt ${r.receiptNumber}`}
      docLabel={`Receipt ${r.receiptNumber}`}
      business={r.business}
    >
      <Text style={st.title}>Payment Receipt</Text>
      <View style={st.meta}>
        <View style={{ flex: 1.3 }}>
          <Text style={st.label}>Received from</Text>
          <Text style={st.strong}>{r.familyName}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Receipt number">{r.receiptNumber}</Field>
          <View style={{ height: 6 }} />
          <Field label="Date received">{formatDate(r.receivedOn)}</Field>
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Method">{r.method}</Field>
          {r.reference ? (
            <>
              <View style={{ height: 6 }} />
              <Field label="Reference">{r.reference}</Field>
            </>
          ) : null}
        </View>
      </View>
      <View style={st.tableHead}>
        <Text style={{ flex: 1 }}>Applied to</Text>
        <Text style={[st.num, { width: 90 }]}>Amount</Text>
      </View>
      {r.appliedTo.map((a) => (
        <View key={a.number} style={st.row} wrap={false}>
          <Text style={{ flex: 1 }}>Invoice {a.number}</Text>
          <Text style={[st.num, { width: 90 }]}>
            {formatUsd(a.amountCents)}
          </Text>
        </View>
      ))}
      {r.toCreditCents > 0 ? (
        <View style={st.row} wrap={false}>
          <Text style={{ flex: 1 }}>Prepaid credit</Text>
          <Text style={[st.num, { width: 90 }]}>
            {formatUsd(r.toCreditCents)}
          </Text>
        </View>
      ) : null}
      <View style={st.totals}>
        <View style={st.dueRow}>
          <Text>Amount received</Text>
          <Text>{formatUsd(r.amountCents)}</Text>
        </View>
        {r.refundedCents > 0 ? (
          <Row label="Refunded" value={formatUsd(-r.refundedCents)} />
        ) : null}
      </View>
      <View style={st.note}>
        <Text>Thank you.</Text>
      </View>
    </Letter>
  );
}

export interface StatementRow {
  date: string;
  description: string;
  chargeCents: number | null;
  paymentCents: number | null;
}

/** An account statement or annual payment summary (a record, not a tax document). */
function StatementDoc({
  business,
  title,
  familyName,
  rangeLabel,
  rows,
  summary,
}: {
  business: BusinessDetails;
  title: string;
  familyName: string;
  rangeLabel: string;
  rows: StatementRow[];
  summary: { label: string; cents: number }[];
}) {
  return (
    <Letter title={title} docLabel={title} business={business}>
      <Text style={st.title}>{title}</Text>
      <View style={st.meta}>
        <View style={{ flex: 1.3 }}>
          <Text style={st.label}>Family</Text>
          <Text style={st.strong}>{familyName}</Text>
        </View>
        <View style={{ flex: 2 }}>
          <Field label="Period">{rangeLabel}</Field>
        </View>
      </View>
      <View>
        <View style={st.tableHead} fixed>
          <Text style={{ width: 70 }}>Date</Text>
          <Text style={{ flex: 1 }}>Description</Text>
          <Text style={[st.num, { width: 80 }]}>Charges</Text>
          <Text style={[st.num, { width: 80 }]}>Payments</Text>
        </View>
        {rows.map((r, i) => (
          <View key={i} style={st.row} wrap={false}>
            <Text style={{ width: 70 }}>{formatDate(r.date, "short")}</Text>
            <Text style={{ flex: 1, paddingRight: 8 }}>{r.description}</Text>
            <Text style={[st.num, { width: 80 }]}>
              {r.chargeCents != null ? formatUsd(r.chargeCents) : ""}
            </Text>
            <Text style={[st.num, { width: 80 }]}>
              {r.paymentCents != null ? formatUsd(r.paymentCents) : ""}
            </Text>
          </View>
        ))}
      </View>
      {!rows.length ? (
        <Text style={[st.muted, { marginTop: 8 }]}>
          No activity in this period.
        </Text>
      ) : null}
      <View style={st.totals} wrap={false}>
        {summary.map((s) => (
          <Row key={s.label} label={s.label} value={formatUsd(s.cents)} />
        ))}
      </View>
    </Letter>
  );
}

export const renderInvoicePdf = (s: InvoiceSnapshot) =>
  renderToBuffer(<InvoiceDoc s={s} />);
export const renderReceiptPdf = (r: ReceiptData) =>
  renderToBuffer(<ReceiptDoc r={r} />);
export const renderStatementPdf = (p: Parameters<typeof StatementDoc>[0]) =>
  renderToBuffer(<StatementDoc {...p} />);

export const invoiceFilename = (number: string) =>
  `Ellie-Coburn-Invoice-${number}.pdf`;
export const receiptFilename = (number: string) =>
  `Ellie-Coburn-Receipt-${number}.pdf`;
