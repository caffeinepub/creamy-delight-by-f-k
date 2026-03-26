import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useCreateOrder } from "@/hooks/useQueries";
import { getAdminSettings } from "@/utils/localStore";
import type { LocalOrder } from "@/utils/localStore";
import { Link } from "@tanstack/react-router";
import { CheckCircle, Loader2, Lock } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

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

  ${
    order.specialInstructions
      ? `<div style="margin-top:16px;padding:12px;background:#fff8e1;border-radius:8px;border-left:3px solid #f59e0b">
    <strong>Special Instructions:</strong> ${order.specialInstructions}
  </div>`
      : ""
  }

  <div style="margin-top:24px;padding:16px;background:#f8f0f2;border-radius:8px">
    <h3 style="margin:0 0 8px">Payment Details</h3>
    <p style="margin:2px 0"><strong>Payment Method:</strong> ${paymentMethodLabel}</p>
    ${transactionRow}
    <p style="margin:2px 0"><strong>Payment Status:</strong> ${order.paymentStatus}</p>
  </div>

  <div style="margin-top:16px;color:#888;font-size:13px">
    <p>Thank you for your order!</p>
  </div>

  <div style="margin-top:24px;text-align:center">
    <button onclick="window.print()" style="background:#c9748a;color:#fff;border:none;padding:10px 28px;border-radius:8px;font-size:15px;cursor:pointer">Print / Download</button>
  </div>
</body>
</html>`;
}

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart();
  const { customer } = useAuth();
  const { mutateAsync: createOrder, isPending } = useCreateOrder();
  const [completedOrder, setCompletedOrder] = useState<LocalOrder | null>(null);
  const adminSettings = getAdminSettings();
  const narrationOptions = adminSettings.narrationOptions ?? [
    "Sugar Free",
    "Low Sugar",
    "Regular",
  ];

  const [form, setForm] = useState({
    name: customer?.name ?? "",
    mobile: customer?.mobile ?? "",
    email: customer?.email ?? "",
    address: "",
    city: "",
    pincode: "",
    paymentMethod: "cod" as "cod" | "upi",
  });
  const [transactionId, setTransactionId] = useState("");
  const [selectedPresets, setSelectedPresets] = useState<string[]>([]);
  const [customNote, setCustomNote] = useState("");
  const [error, setError] = useState("");

  // Auth guard
  if (!customer) {
    return (
      <main className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="bg-card rounded-3xl shadow-card p-12">
          <Lock className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold mb-2">
            Please login to continue
          </h2>
          <p className="text-muted-foreground mb-6">
            You need to be logged in to place an order.
          </p>
          <Button
            asChild
            className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
            data-ocid="checkout.primary_button"
          >
            <Link to="/login">Login</Link>
          </Button>
        </div>
      </main>
    );
  }

  const togglePreset = (opt: string) => {
    setSelectedPresets((prev) =>
      prev.includes(opt) ? prev.filter((p) => p !== opt) : [...prev, opt],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (
      !form.name ||
      !form.mobile ||
      !form.address ||
      !form.city ||
      !form.pincode
    ) {
      setError("Please fill in all required fields.");
      return;
    }
    if (form.mobile.length < 10) {
      setError("Please enter a valid mobile number.");
      return;
    }
    if (form.pincode.length < 6) {
      setError("Please enter a valid 6-digit pincode.");
      return;
    }
    if (form.paymentMethod === "upi" && !transactionId.trim()) {
      setError("Transaction ID is required for online payment.");
      return;
    }
    try {
      const specialInstructions = [...selectedPresets, customNote.trim()]
        .filter(Boolean)
        .join("; ");
      const orderItems = items.map((item) => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      }));
      const order = await createOrder({
        customerName: form.name,
        customerMobile: form.mobile,
        customerEmail: form.email,
        address: form.address,
        city: form.city,
        pincode: form.pincode,
        items: orderItems,
        totalAmount: totalPrice,
        paymentMethod: form.paymentMethod,
        specialInstructions: specialInstructions || undefined,
        transactionId:
          form.paymentMethod === "upi" ? transactionId.trim() : undefined,
      });
      setCompletedOrder(order);
      clearCart();
      toast.success("Order placed successfully!");
    } catch {
      setError("Failed to place order. Please try again.");
    }
  };

  const openInvoice = () => {
    if (!completedOrder) return;
    const html = generateInvoiceHtml(completedOrder);
    const w = window.open("", "_blank");
    if (w) {
      w.document.write(html);
      w.document.close();
    }
  };

  if (completedOrder) {
    return (
      <main
        className="max-w-lg mx-auto px-4 py-20 text-center"
        data-ocid="checkout.success_state"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-6" />
          <h1 className="font-display text-3xl font-bold text-foreground mb-3">
            Order Placed!
          </h1>
          <p className="text-muted-foreground mb-2">
            Thank you, {completedOrder.customerName}!
          </p>
          <div className="bg-accent/30 rounded-2xl p-4 mb-4">
            <p className="text-sm text-muted-foreground">Order ID</p>
            <p className="font-display text-2xl font-bold text-primary">
              #{completedOrder.id}
            </p>
          </div>
          <div className="bg-card rounded-2xl p-4 mb-6 text-left text-sm space-y-1 shadow-card">
            <p>
              <span className="text-muted-foreground">Payment:</span>{" "}
              {completedOrder.paymentMethod === "cod"
                ? "Cash on Delivery"
                : "Online (UPI)"}
            </p>
            {completedOrder.paymentMethod === "upi" &&
              completedOrder.transactionId && (
                <p>
                  <span className="text-muted-foreground">Transaction ID:</span>{" "}
                  <span className="font-mono">
                    {completedOrder.transactionId}
                  </span>
                </p>
              )}
            <p>
              <span className="text-muted-foreground">Status:</span>{" "}
              {completedOrder.paymentStatus}
            </p>
            <p>
              <span className="text-muted-foreground">Deliver to:</span>{" "}
              {completedOrder.address}, {completedOrder.city} -{" "}
              {completedOrder.pincode}
            </p>
            {completedOrder.specialInstructions && (
              <p>
                <span className="text-muted-foreground">Instructions:</span>{" "}
                {completedOrder.specialInstructions}
              </p>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={openInvoice}
              variant="outline"
              className="rounded-2xl"
              data-ocid="checkout.secondary_button"
            >
              View / Download Invoice
            </Button>
            <Button
              asChild
              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
              data-ocid="checkout.primary_button"
            >
              <Link to="/shop">Continue Shopping</Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            <Link to="/my-orders" className="text-primary hover:underline">
              View all your orders
            </Link>
          </p>
        </motion.div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="max-w-lg mx-auto px-4 py-20 text-center">
        <h2 className="font-display text-2xl font-bold mb-4">
          Your cart is empty
        </h2>
        <Button
          asChild
          className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
          data-ocid="checkout.primary_button"
        >
          <Link to="/shop">Go to Shop</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="font-display text-3xl font-bold text-foreground mb-8">
          Checkout
        </h1>

        <div className="grid md:grid-cols-2 gap-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Delivery Address */}
            <div>
              <h2 className="font-semibold text-lg mb-4">Delivery Address</h2>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    placeholder="Jane Smith"
                    className="mt-1 rounded-xl"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    data-ocid="checkout.input"
                  />
                </div>
                <div>
                  <Label htmlFor="mobile">Mobile Number *</Label>
                  <Input
                    id="mobile"
                    type="tel"
                    placeholder="9876543210"
                    className="mt-1 rounded-xl"
                    value={form.mobile}
                    onChange={(e) =>
                      setForm({ ...form, mobile: e.target.value })
                    }
                    required
                    data-ocid="checkout.input"
                  />
                </div>
                <div>
                  <Label htmlFor="address">Address *</Label>
                  <Input
                    id="address"
                    placeholder="House No, Street, Area"
                    className="mt-1 rounded-xl"
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    required
                    data-ocid="checkout.input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      placeholder="Mumbai"
                      className="mt-1 rounded-xl"
                      value={form.city}
                      onChange={(e) =>
                        setForm({ ...form, city: e.target.value })
                      }
                      required
                      data-ocid="checkout.input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="pincode">Pincode *</Label>
                    <Input
                      id="pincode"
                      placeholder="400001"
                      maxLength={6}
                      className="mt-1 rounded-xl"
                      value={form.pincode}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          pincode: e.target.value.replace(/\D/g, ""),
                        })
                      }
                      required
                      data-ocid="checkout.input"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email">
                    Email{" "}
                    <span className="text-muted-foreground text-xs">
                      (optional)
                    </span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="jane@example.com"
                    className="mt-1 rounded-xl"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    data-ocid="checkout.input"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Payment */}
            <div>
              <h2 className="font-semibold text-lg mb-4">Payment Method</h2>
              <RadioGroup
                value={form.paymentMethod}
                onValueChange={(v) => {
                  setForm({ ...form, paymentMethod: v as "cod" | "upi" });
                  if (v === "cod") setTransactionId("");
                }}
                className="space-y-3"
              >
                <div className="flex items-center space-x-3 border border-border rounded-xl px-4 py-3">
                  <RadioGroupItem value="cod" id="cod" />
                  <Label htmlFor="cod" className="cursor-pointer flex-1">
                    <span className="font-medium">Cash on Delivery</span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Pay when your order arrives
                    </p>
                  </Label>
                </div>
                <div className="flex items-start space-x-3 border border-border rounded-xl px-4 py-3">
                  <RadioGroupItem value="upi" id="upi" className="mt-1" />
                  <Label htmlFor="upi" className="cursor-pointer flex-1">
                    <span className="font-medium">Online Payment (UPI)</span>
                    {form.paymentMethod === "upi" && (
                      <div className="mt-3 space-y-3">
                        <div className="p-3 bg-accent/20 rounded-xl">
                          {adminSettings.upiId ? (
                            <>
                              <p className="text-sm font-medium mb-1">
                                Pay to UPI ID:
                              </p>
                              <p className="text-primary font-mono text-sm font-bold">
                                {adminSettings.upiId}
                              </p>
                              {adminSettings.upiQrCode && (
                                <img
                                  src={adminSettings.upiQrCode}
                                  alt="UPI QR Code"
                                  className="mt-2 w-32 h-32 object-contain rounded-lg border border-border"
                                />
                              )}
                            </>
                          ) : (
                            <p className="text-xs text-muted-foreground">
                              UPI details will be shared after order
                              confirmation.
                            </p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="transaction-id">
                            Transaction ID{" "}
                            <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="transaction-id"
                            placeholder="Enter UPI Transaction ID"
                            className="mt-1 rounded-xl font-mono text-sm"
                            value={transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                            data-ocid="checkout.input"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Enter the transaction ID from your UPI app after
                            payment.
                          </p>
                        </div>
                      </div>
                    )}
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            {/* Special Instructions */}
            <div>
              <h2 className="font-semibold text-lg mb-3">
                Special Instructions
              </h2>
              <p className="text-xs text-muted-foreground mb-3">
                Select preset options or add custom notes
              </p>
              {narrationOptions.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {narrationOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => togglePreset(opt)}
                      className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                        selectedPresets.includes(opt)
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
              <Textarea
                placeholder="Any other instructions... (e.g. less sweet, no nuts)"
                className="rounded-xl text-sm"
                rows={2}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                data-ocid="checkout.textarea"
              />
            </div>

            {error && (
              <div
                className="bg-destructive/10 text-destructive text-sm rounded-xl p-3"
                data-ocid="checkout.error_state"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
              disabled={isPending}
              data-ocid="checkout.submit_button"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Placing Order...
                </>
              ) : (
                `Place Order — ₹${totalPrice.toFixed(2)}`
              )}
            </Button>
          </form>

          {/* Order Summary */}
          <div>
            <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
            <div className="bg-card rounded-2xl p-5 shadow-card space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-foreground">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-medium">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span className="text-primary">₹{totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
