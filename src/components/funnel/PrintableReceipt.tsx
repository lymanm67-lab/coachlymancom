import { useRef } from "react";
import { Printer, FileText, CheckCircle, Calendar, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import type { Funnel } from "@/hooks/useFunnel";
import { formatCents } from "@/lib/funnelConfig";

interface PrintableReceiptProps {
  funnel: Funnel;
  name: string;
  email: string;
}

const PrintableReceipt = ({ funnel, name, email }: PrintableReceiptProps) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const content = receiptRef.current;
    if (!content) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Order Confirmation — ${funnel.main_product_name}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Georgia', serif; color: #1a1a2e; padding: 40px; max-width: 700px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 2px solid #c8a97e; padding-bottom: 20px; margin-bottom: 24px; }
          .header h1 { font-size: 14px; text-transform: uppercase; letter-spacing: 3px; color: #c8a97e; margin-bottom: 8px; }
          .header h2 { font-size: 24px; color: #1a1a2e; }
          .header p { font-size: 12px; color: #666; margin-top: 4px; }
          .section { margin-bottom: 20px; }
          .section-title { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #c8a97e; margin-bottom: 8px; font-weight: bold; }
          .detail-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #eee; font-size: 14px; }
          .detail-row .label { color: #666; }
          .detail-row .value { font-weight: bold; }
          .total-row { display: flex; justify-content: space-between; padding: 10px 0; border-top: 2px solid #1a1a2e; font-size: 18px; font-weight: bold; margin-top: 8px; }
          .checklist { list-style: none; }
          .checklist li { padding: 8px 0; border-bottom: 1px solid #f0f0f0; font-size: 13px; display: flex; align-items: center; gap: 8px; }
          .checklist li::before { content: "☐"; font-size: 16px; color: #c8a97e; }
          .footer { text-align: center; margin-top: 32px; padding-top: 16px; border-top: 1px solid #eee; font-size: 11px; color: #999; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Dr. Lyman Montgomery III</h1>
          <h2>Order Confirmation</h2>
          <p>${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
        </div>

        <div class="section">
          <div class="section-title">Customer Details</div>
          ${name ? `<div class="detail-row"><span class="label">Name</span><span class="value">${name}</span></div>` : ""}
          ${email ? `<div class="detail-row"><span class="label">Email</span><span class="value">${email}</span></div>` : ""}
        </div>

        <div class="section">
          <div class="section-title">Order Summary</div>
          <div class="detail-row">
            <span class="label">${funnel.main_product_name}</span>
            <span class="value">${formatCents(funnel.main_price_cents)}</span>
          </div>
          <div class="total-row">
            <span>Total</span>
            <span>${formatCents(funnel.main_price_cents)}</span>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Your Next Steps</div>
          <ul class="checklist">
            <li>Check your email for access instructions</li>
            ${funnel.delivery_url ? "<li>Download or access your purchase</li>" : ""}
            <li>Join the leadership community</li>
            <li>Book your free strategy call</li>
            <li>Explore free resources & assessments</li>
          </ul>
        </div>

        <div class="footer">
          <p>CoachLyman.com • Dr. Lyman Montgomery III</p>
          <p>Questions? Email support@coachlyman.com</p>
        </div>
      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.print();
  };

  return (
    <motion.div variants={fadeUp}>
      <Button
        variant="outline"
        size="sm"
        onClick={handlePrint}
        className="gap-2 text-muted-foreground hover:text-accent"
      >
        <Printer className="w-4 h-4" />
        Print Receipt & Next Steps
      </Button>
    </motion.div>
  );
};

export default PrintableReceipt;
