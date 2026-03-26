import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/context/AuthContext";
import { getAdminSettings, getOrdersByMobile } from "@/utils/localStore";
import type { LocalOrder } from "@/utils/localStore";
import { Link } from "@tanstack/react-router";
import { Download, FileText, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

function downloadCSV(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function generateInvoiceHtml(order: LocalOrder): string {
  const settings = getAdminSettings();
  const itemRows = order.items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #eee">${item.name}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:center">${item.quantity}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:right">&#8377;${item.price.toFixed(2)}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:right">&#8377;${(item.price * item.quantity).toFixed(2)}</td>
        </tr>`,
    )
    .join("");

  const paymentMethodLabel =
    order.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment (UPI)";
  const transactionRow =
    order.paymentMethod === "upi" && order.transactionId
      ? `<p style="margin:2px 0"><strong>Transaction ID:</strong> ${order.transactionId}</p>`
      : "";

  return `<!DOCTYPE html>
<html>
<head><title>Invoice ${order.id}</title>
<style>body{font-family:sans-serif;max-width:700px;margin:40px auto;color:#333}h1{color:#c9748a}table{width:100%;border-collapse:collapse}th{background:#f8f0f2;padding:10px 12px;text-align:left}@media print{button{display:none}}</style>
</head>
<body>
  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:32px">
    <div>
      <h1 style="margin:0;font-size:28px">Creamy Delight By F.K</h1>
      ${settings.businessAddress ? `<p style="margin:4px 0;color:#888">${settings.businessAddress}</p>` : ""}
      ${settings.contactNumber ? `<p style="margin:4px 0;color:#888">Phone: ${settings.contactNumber}</p>` : ""}
      ${settings.emailId ? `<p style="margin:4px 0;color:#888">Email: ${settings.emailId}</p>` : ""}
    </div>
    <div style="text-align:right">
      <h2 style="margin:0;color:#888">INVOICE</h2>
      <p style="margin:4px 0"><strong>Order ID:</strong> ${order.id}</p>
      <p style="margin:4px 0"><strong>Date:</strong> ${new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
      <p style="margin:4px 0"><strong>Status:</strong> ${order.status}</p>
    </div>
  </div>
  <div style="background:#f8f0f2;border-radius:8px;padding:16px;margin-bottom:24px">
    <h3 style="margin:0 0 8px">Bill To</h3>
    <p style="margin:2px 0">${order.customerName}</p>
    <p style="margin:2px 0">Mobile: ${order.customerMobile}</p>
    ${order.customerEmail ? `<p style="margin:2px 0">Email: ${order.customerEmail}</p>` : ""}
    <p style="margin:2px 0">${order.address}, ${order.city} - ${order.pincode}</p>
  </div>
  <table>
    <thead><tr>
      <th>Product</th><th style="text-align:center">Qty</th>
      <th style="text-align:right">Unit Price</th>
      <th style="text-align:right">Amount</th>
    </tr></thead>
    <tbody>${itemRows}</tbody>
  </table>
  <div style="text-align:right;margin-top:16px;padding-top:16px;border-top:2px solid #c9748a">
    <span style="font-size:18px"><strong>Total: &#8377;${order.totalAmount.toFixed(2)}</strong></span>
  </div>
  ${order.specialInstructions ? `<div style="margin-top:16px;padding:12px;background:#fff8e1;border-radius:8px;border-left:3px solid #f59e0b"><strong>Special Instructions:</strong> ${order.specialInstructions}</div>` : ""}
  <div style="margin-top:24px;padding:16px;background:#f8f0f2;border-radius:8px">
    <h3 style="margin:0 0 8px">Payment Details</h3>
    <p style="margin:2px 0"><strong>Payment Method:</strong> ${paymentMethodLabel}</p>
    ${transactionRow}
    <p style="margin:2px 0"><strong>Payment Status:</strong> ${order.paymentStatus}</p>
  </div>
  <div style="margin-top:16px;color:#888;font-size:13px"><p>Thank you for your order!</p></div>
  <div style="margin-top:24px;text-align:center">
    <button onclick="window.print()" style="background:#c9748a;color:#fff;border:none;padding:10px 28px;border-radius:8px;font-size:15px;cursor:pointer">Print / Download</button>
  </div>
</body>
</html>`;
}

function OrderCard({ order }: { order: LocalOrder }) {
  const openInvoice = () => {
    const html = generateInvoiceHtml(order);
    const w = window.open("", "_blank");
    if (w) {
      w.document.write(html);
      w.document.close();
    }
  };

  return (
    <div className="bg-card rounded-2xl shadow-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div>
          <p className="font-semibold text-foreground">#{order.id}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {new Date(order.createdAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status] ?? "bg-muted text-muted-foreground"}`}
          >
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </span>
          <Badge variant="outline" className="text-xs">
            {order.paymentMethod === "cod" ? "COD" : "UPI"}
          </Badge>
        </div>
      </div>

      <Separator className="mb-3" />

      <div className="space-y-2 mb-3">
        {order.items.map((item, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: stable list
          <div key={i} className="flex justify-between text-sm">
            <span className="text-foreground">
              {item.name} × {item.quantity}
            </span>
            <span className="font-medium text-foreground">
              ₹{(item.price * item.quantity).toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      <Separator className="mb-3" />

      <div className="flex items-center justify-between">
        <div>
          <p className="font-bold text-primary">
            ₹{order.totalAmount.toFixed(2)}
          </p>
          <p className="text-xs text-muted-foreground">{order.paymentStatus}</p>
          {order.paymentMethod === "upi" && order.transactionId && (
            <p className="text-xs text-muted-foreground font-mono">
              TXN: {order.transactionId}
            </p>
          )}
        </div>
        <Button
          size="sm"
          variant="outline"
          className="rounded-xl gap-1.5"
          onClick={openInvoice}
          data-ocid="myorders.invoice_button"
        >
          <FileText className="h-3.5 w-3.5" />
          Invoice
        </Button>
      </div>
    </div>
  );
}

export default function MyOrders() {
  const { customer } = useAuth();

  if (!customer) {
    return (
      <main className="max-w-lg mx-auto px-4 py-20 text-center">
        <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="font-display text-2xl font-bold mb-2">
          Sign in to view orders
        </h2>
        <p className="text-muted-foreground mb-6">
          You need to be logged in to see your order history.
        </p>
        <Button
          asChild
          className="bg-primary text-primary-foreground rounded-2xl"
          data-ocid="myorders.primary_button"
        >
          <Link to="/login">Log In</Link>
        </Button>
      </main>
    );
  }

  const orders = getOrdersByMobile(customer.mobile);

  const handleDownloadLedger = () => {
    const header =
      "Order ID,Date,Items,Total Amount,Payment Method,Transaction ID,Payment Status";
    const rows = orders.map((o) => {
      const items = o.items.map((i) => `${i.name} x${i.quantity}`).join(" | ");
      const date = new Date(o.createdAt).toLocaleDateString("en-IN");
      const method =
        o.paymentMethod === "cod" ? "Cash on Delivery" : "Online (UPI)";
      const txnId = o.paymentMethod === "upi" ? (o.transactionId ?? "") : "";
      const status = o.paymentStatus ?? "pending";
      return `"${o.id}","${date}","${items}","${o.totalAmount.toFixed(2)}","${method}","${txnId}","${status}"`;
    });
    downloadCSV(
      `my_ledger_${customer.mobile}.csv`,
      [header, ...rows].join("\n"),
    );
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">
              My Orders
            </h1>
            <p className="text-muted-foreground mt-1">
              Hi {customer.name.split(" ")[0]}, here are all your orders.
            </p>
          </div>
          {orders.length > 0 && (
            <Button
              variant="outline"
              className="rounded-xl gap-1.5"
              onClick={handleDownloadLedger}
              data-ocid="myorders.secondary_button"
            >
              <Download className="h-4 w-4" />
              Download Ledger
            </Button>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-16" data-ocid="myorders.empty_state">
            <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="font-display text-xl font-bold mb-2">
              No orders yet
            </h2>
            <p className="text-muted-foreground mb-6">
              Start shopping and your orders will appear here.
            </p>
            <Button
              asChild
              className="bg-primary text-primary-foreground rounded-2xl"
              data-ocid="myorders.primary_button"
            >
              <Link to="/shop">Shop Now</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        )}
      </motion.div>
    </main>
  );
}
