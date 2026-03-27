import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { useCategories } from "@/context/CategoryContext";
import {
  useAddProduct,
  useCustomerActivities,
  useDeleteOrder,
  useDeleteProduct,
  useDeleteUser,
  useOrders,
  useProducts,
  useUpdateOrder,
  useUpdateOrderStatus,
  useUpdateProduct,
  useUsers,
} from "@/hooks/useQueries";
import type { OrderType, ProductWithId, UserType } from "@/hooks/useQueries";
import type { LocalProduct } from "@/utils/localStore";
import {
  getAdminSettings,
  getOrders,
  saveAdminSettings,
} from "@/utils/localStore";
import {
  Bell,
  Check,
  Download,
  Edit2,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  Settings,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";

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

function AdminLogin() {
  const { adminLogin } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const ok = adminLogin(form.username, form.password);
    if (!ok) setError("Invalid username or password.");
  };

  return (
    <main className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div
        className="w-full max-w-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🔐</div>
          <h1 className="font-display text-2xl font-bold">Admin Panel</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Creamy Delight By F.K
          </p>
        </div>
        <form
          onSubmit={handleSubmit}
          className="bg-card rounded-3xl shadow-card p-8 space-y-4"
        >
          <div>
            <Label htmlFor="admin-user">Username</Label>
            <Input
              id="admin-user"
              className="mt-1 rounded-xl"
              placeholder="admin"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              data-ocid="admin.input"
            />
          </div>
          <div>
            <Label htmlFor="admin-pass">Password</Label>
            <Input
              id="admin-pass"
              type="password"
              className="mt-1 rounded-xl"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              data-ocid="admin.input"
            />
          </div>
          {error && (
            <p
              className="text-destructive text-sm"
              data-ocid="admin.error_state"
            >
              {error}
            </p>
          )}
          <Button
            type="submit"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
            data-ocid="admin.submit_button"
          >
            Login
          </Button>
        </form>
      </motion.div>
    </main>
  );
}

function ProductModal({
  product,
  onClose,
}: { product: ProductWithId | null; onClose: () => void }) {
  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();
  const { categories } = useCategories();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<Omit<LocalProduct, "id">>(
    product
      ? {
          name: product.name,
          description: product.description,
          price: product.price,
          category: product.category,
          imageUrl: product.imageUrl,
          inStock: product.inStock,
        }
      : {
          name: "",
          description: "",
          price: 0,
          category: categories[0] ?? "Cakes",
          imageUrl: "",
          inStock: true,
        },
  );
  const isEdit = !!product;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm((prev) => ({
        ...prev,
        imageUrl: (ev.target?.result as string) ?? "",
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Product name is required.");
      return;
    }
    try {
      if (isEdit) {
        await updateProduct.mutateAsync({ id: product.id, product: form });
        toast.success("Product updated!");
      } else {
        await addProduct.mutateAsync(form);
        toast.success("Product added!");
      }
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save product.");
    }
  };

  const isPending = addProduct.isPending || updateProduct.isPending;

  return (
    <DialogContent className="max-w-md rounded-2xl" data-ocid="admin.dialog">
      <DialogHeader>
        <DialogTitle className="font-display">
          {isEdit ? "Edit Product" : "Add Product"}
        </DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4 mt-2">
        <div>
          <Label>Name</Label>
          <Input
            className="mt-1 rounded-xl"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            data-ocid="admin.input"
          />
        </div>
        <div>
          <Label>Description</Label>
          <Textarea
            className="mt-1 rounded-xl"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            data-ocid="admin.textarea"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Price (₹)</Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              className="mt-1 rounded-xl"
              value={form.price}
              onChange={(e) =>
                setForm({
                  ...form,
                  price: Number.parseFloat(e.target.value) || 0,
                })
              }
              data-ocid="admin.input"
            />
          </div>
          <div>
            <Label>Category</Label>
            <Select
              value={form.category}
              onValueChange={(v) => setForm({ ...form, category: v })}
            >
              <SelectTrigger
                className="mt-1 rounded-xl"
                data-ocid="admin.select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label>In Stock</Label>
          <Select
            value={form.inStock ? "true" : "false"}
            onValueChange={(v) => setForm({ ...form, inStock: v === "true" })}
          >
            <SelectTrigger className="mt-1 rounded-xl" data-ocid="admin.select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">In Stock</SelectItem>
              <SelectItem value="false">Out of Stock</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Product Image</Label>
          <div className="mt-1 flex items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 border border-border rounded-xl text-sm hover:bg-muted transition-colors"
              data-ocid="admin.upload_button"
            >
              {form.imageUrl ? "Change Image" : "Upload Image"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*"
              className="hidden"
              onChange={handleImageChange}
            />
            {form.imageUrl ? (
              <img
                src={form.imageUrl}
                alt="Preview"
                className="h-12 w-12 object-cover rounded-lg border border-border"
              />
            ) : (
              <span className="text-sm text-muted-foreground">
                No image selected
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Supports JPG, PNG, WEBP
          </p>
        </div>

        <div className="flex gap-3 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-xl"
            data-ocid="admin.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="bg-primary text-primary-foreground rounded-xl"
            disabled={isPending}
            data-ocid="admin.submit_button"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isEdit ? (
              "Update"
            ) : (
              "Add Product"
            )}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}

function EditOrderModal({
  order,
  onClose,
}: { order: OrderType; onClose: () => void }) {
  const updateOrder = useUpdateOrder();
  const [form, setForm] = useState({
    customerName: order.customerName,
    customerMobile: order.customerMobile,
    customerEmail: order.customerEmail,
    address: order.address,
    city: order.city,
    pincode: order.pincode,
    status: order.status,
    paymentStatus: order.paymentStatus ?? "pending",
    specialInstructions: order.specialInstructions ?? "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateOrder.mutateAsync({ id: order.id, updates: form });
      toast.success("Order updated!");
      onClose();
    } catch {
      toast.error("Failed to update order.");
    }
  };

  return (
    <DialogContent className="max-w-md rounded-2xl" data-ocid="admin.dialog">
      <DialogHeader>
        <DialogTitle className="font-display">
          Edit Order #{order.id}
        </DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-3 mt-2">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Customer Name</Label>
            <Input
              className="mt-1 rounded-xl"
              value={form.customerName}
              onChange={(e) =>
                setForm({ ...form, customerName: e.target.value })
              }
              data-ocid="admin.input"
            />
          </div>
          <div>
            <Label>Mobile</Label>
            <Input
              className="mt-1 rounded-xl"
              value={form.customerMobile}
              onChange={(e) =>
                setForm({ ...form, customerMobile: e.target.value })
              }
              data-ocid="admin.input"
            />
          </div>
        </div>
        <div>
          <Label>Address</Label>
          <Input
            className="mt-1 rounded-xl"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            data-ocid="admin.input"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>City</Label>
            <Input
              className="mt-1 rounded-xl"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              data-ocid="admin.input"
            />
          </div>
          <div>
            <Label>Pincode</Label>
            <Input
              className="mt-1 rounded-xl"
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              data-ocid="admin.input"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Order Status</Label>
            <Select
              value={form.status}
              onValueChange={(v) => setForm({ ...form, status: v })}
            >
              <SelectTrigger
                className="mt-1 rounded-xl"
                data-ocid="admin.select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Payment Status</Label>
            <Select
              value={form.paymentStatus}
              onValueChange={(v) =>
                setForm({ ...form, paymentStatus: v as "paid" | "pending" })
              }
            >
              <SelectTrigger
                className="mt-1 rounded-xl"
                data-ocid="admin.select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <Label>Special Instructions</Label>
          <Textarea
            className="mt-1 rounded-xl"
            rows={2}
            value={form.specialInstructions}
            onChange={(e) =>
              setForm({ ...form, specialInstructions: e.target.value })
            }
            data-ocid="admin.textarea"
          />
        </div>
        <div className="flex gap-3 justify-end pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="rounded-xl"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="bg-primary text-primary-foreground rounded-xl"
            disabled={updateOrder.isPending}
            data-ocid="admin.submit_button"
          >
            {updateOrder.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}

function CustomerLedgerModal({
  user,
  onClose,
}: { user: UserType; onClose: () => void }) {
  const orders = getOrders().filter((o) => o.customerMobile === user.mobile);
  const totalSpent = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const paidCount = orders.filter((o) => o.paymentStatus === "paid").length;
  const pendingCount = orders.filter((o) => o.paymentStatus !== "paid").length;

  return (
    <DialogContent className="max-w-lg rounded-2xl" data-ocid="admin.dialog">
      <DialogHeader>
        <DialogTitle className="font-display">Customer Ledger</DialogTitle>
      </DialogHeader>
      <div className="space-y-4 mt-2">
        <div className="bg-accent/20 rounded-xl p-4">
          <p className="font-semibold text-lg">{user.name}</p>
          <p className="text-sm text-muted-foreground">{user.mobile}</p>
          {user.email && (
            <p className="text-sm text-muted-foreground">{user.email}</p>
          )}
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-card rounded-xl p-3 text-center shadow-card">
            <p className="text-2xl font-bold text-primary">{orders.length}</p>
            <p className="text-xs text-muted-foreground mt-1">Total Orders</p>
          </div>
          <div className="bg-card rounded-xl p-3 text-center shadow-card">
            <p className="text-2xl font-bold text-primary">
              ₹{totalSpent.toFixed(0)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">Total Spent</p>
          </div>
          <div className="bg-card rounded-xl p-3 text-center shadow-card">
            <p className="text-lg font-bold text-green-600">{paidCount}</p>
            <p className="text-xs text-muted-foreground">Paid</p>
            <p className="text-lg font-bold text-yellow-600">{pendingCount}</p>
            <p className="text-xs text-muted-foreground">Pending</p>
          </div>
        </div>
        {orders.length > 0 && (
          <div>
            <h3 className="font-semibold mb-2 text-sm">Order History</h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {orders.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between text-sm bg-muted/50 rounded-lg px-3 py-2"
                >
                  <div>
                    <span className="font-mono text-xs font-medium">
                      #{o.id}
                    </span>
                    <span className="ml-2 text-muted-foreground">
                      {new Date(o.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      ₹{o.totalAmount.toFixed(2)}
                    </span>
                    <Badge
                      variant="outline"
                      className={
                        o.paymentStatus === "paid"
                          ? "text-green-600 border-green-300"
                          : "text-yellow-600 border-yellow-300"
                      }
                    >
                      {o.paymentStatus ?? "pending"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            className="rounded-xl gap-1.5"
            onClick={() => {
              const header =
                "Order ID,Date,Items,Total Amount,Payment Method,Payment Status,Order Status";
              const rows = orders.map((o) => {
                const items = o.items
                  .map(
                    (i: { name: string; quantity: number }) =>
                      `${i.name} x${i.quantity}`,
                  )
                  .join(" | ");
                const date = new Date(o.createdAt).toLocaleDateString("en-IN");
                const method =
                  o.paymentMethod === "cod"
                    ? "Cash on Delivery"
                    : "Online (UPI)";
                const status = o.paymentStatus ?? "pending";
                return `"${o.id}","${date}","${items}","${o.totalAmount.toFixed(2)}","${method}","${status}","${o.status}"`;
              });
              downloadCSV(
                `ledger_${user.mobile}.csv`,
                [header, ...rows].join("\n"),
              );
            }}
            data-ocid="admin.secondary_button"
          >
            <Download className="h-4 w-4" />
            CSV
          </Button>
          <Button
            variant="outline"
            className="rounded-xl gap-1.5"
            onClick={() => {
              const rows = orders
                .map((o) => {
                  return `<tr style="border-bottom:1px solid #eee"><td>${o.id}</td><td>${new Date(o.createdAt).toLocaleDateString("en-IN")}</td><td>${o.items.map((i: { name: string; quantity: number }) => `${i.name} x${i.quantity}`).join(", ")}</td><td>&#8377;${o.totalAmount.toFixed(2)}</td><td>${o.paymentStatus ?? "pending"}</td><td>${o.status}</td></tr>`;
                })
                .join("");
              const html = `<!DOCTYPE html><html><head><title>Ledger - ${user.name}</title><style>body{font-family:sans-serif;max-width:800px;margin:40px auto}table{width:100%;border-collapse:collapse}th{background:#f8f0f2;padding:8px}td{padding:8px}@media print{button{display:none}}</style></head><body><h1 style="color:#c9748a">Customer Ledger</h1><p><strong>${user.name}</strong> | ${user.mobile}</p><table><thead><tr><th>Order ID</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table><div style="text-align:right;margin-top:16px;font-size:18px"><strong>Total Spent: &#8377;${orders.reduce((s: number, o: { totalAmount: number }) => s + o.totalAmount, 0).toFixed(2)}</strong></div><div style="margin-top:24px;text-align:center"><button onclick="window.print()" style="background:#c9748a;color:#fff;border:none;padding:10px 28px;border-radius:8px;cursor:pointer">Print / Save PDF</button></div></body></html>`;
              const w = window.open("", "_blank");
              if (w) {
                w.document.write(html);
                w.document.close();
              }
            }}
            data-ocid="admin.secondary_button"
          >
            <Download className="h-4 w-4" />
            PDF
          </Button>
          <Button variant="outline" onClick={onClose} className="rounded-xl">
            Close
          </Button>
        </div>
      </div>
    </DialogContent>
  );
}

function CategoriesTab() {
  const { categories, addCategory, updateCategory, deleteCategory } =
    useCategories();
  const { data: products } = useProducts();
  const [newCat, setNewCat] = useState("");
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const handleAdd = () => {
    const ok = addCategory(newCat);
    if (ok) {
      setNewCat("");
      toast.success("Category added!");
    } else {
      toast.error("Category already exists or name is empty.");
    }
  };

  const handleEditSave = (oldName: string) => {
    const ok = updateCategory(oldName, editValue);
    if (ok) {
      setEditingCat(null);
      toast.success("Category updated!");
    } else {
      toast.error("Invalid name or already exists.");
    }
  };

  const handleDelete = (name: string) => {
    const usedBy = (products ?? []).filter((p) => p.category === name);
    if (usedBy.length > 0) {
      toast.error(
        `Cannot delete "${name}" — ${usedBy.length} product(s) use this category.`,
      );
      return;
    }
    if (!window.confirm(`Delete category "${name}"?`)) return;
    deleteCategory(name);
    toast.success("Category deleted.");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-semibold text-lg mb-4">Manage Categories</h2>
        <div className="flex gap-2 mb-4">
          <Input
            placeholder="New category name"
            className="rounded-xl max-w-xs"
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            onKeyDown={(e) =>
              e.key === "Enter" &&
              (() => {
                e.preventDefault();
                handleAdd();
              })()
            }
            data-ocid="categories.input"
          />
          <Button
            onClick={handleAdd}
            className="bg-primary text-primary-foreground rounded-xl"
            data-ocid="categories.primary_button"
          >
            <Plus className="h-4 w-4 mr-1" /> Add
          </Button>
        </div>

        <div className="bg-card rounded-2xl shadow-card overflow-hidden">
          {categories.length === 0 ? (
            <div
              className="py-10 text-center text-muted-foreground"
              data-ocid="categories.empty_state"
            >
              No categories yet.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {categories.map((cat, i) => (
                <li
                  key={cat}
                  className="flex items-center justify-between px-4 py-3"
                  data-ocid={`categories.item.${i + 1}`}
                >
                  {editingCat === cat ? (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        className="rounded-lg h-8 text-sm"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleEditSave(cat)
                        }
                        autoFocus
                        data-ocid="categories.input"
                      />
                      <button
                        type="button"
                        onClick={() => handleEditSave(cat)}
                        className="p-1 text-green-600 hover:bg-green-50 rounded"
                        data-ocid="categories.confirm_button"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCat(null)}
                        className="p-1 text-muted-foreground hover:bg-muted rounded"
                        data-ocid="categories.cancel_button"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <span className="font-medium text-sm">{cat}</span>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="rounded-lg h-8 w-8 p-0"
                          onClick={() => {
                            setEditingCat(cat);
                            setEditValue(cat);
                          }}
                          data-ocid={`categories.edit_button.${i + 1}`}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="rounded-lg h-8 w-8 p-0 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(cat)}
                          data-ocid={`categories.delete_button.${i + 1}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function SettingsTab() {
  const [settings, setSettings] = useState(getAdminSettings);
  const { changeAdminPassword } = useAuth();
  const qrInputRef = useRef<HTMLInputElement>(null);
  const [newNarration, setNewNarration] = useState("");
  const [editNarrationIdx, setEditNarrationIdx] = useState<number | null>(null);
  const [editNarrationVal, setEditNarrationVal] = useState("");

  // Admin password change state
  const [adminPwForm, setAdminPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const narrationOptions = settings.narrationOptions ?? [
    "Sugar Free",
    "Low Sugar",
    "Regular",
  ];

  const handleAdminPasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPwForm.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (adminPwForm.newPassword !== adminPwForm.confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    const ok = changeAdminPassword(
      adminPwForm.currentPassword,
      adminPwForm.newPassword,
    );
    if (ok) {
      toast.success("Admin password changed successfully!");
      setAdminPwForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } else {
      toast.error("Current password is incorrect.");
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveAdminSettings(settings);
    window.dispatchEvent(new Event("adminSettingsUpdated"));
    toast.success("Settings saved!");
  };

  const handleQrChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSettings((prev) => ({
        ...prev,
        upiQrCode: (ev.target?.result as string) ?? "",
      }));
    };
    reader.readAsDataURL(file);
  };

  const addNarration = () => {
    const val = newNarration.trim();
    if (!val) return;
    if (narrationOptions.includes(val)) {
      toast.error("Option already exists.");
      return;
    }
    setSettings((prev) => ({
      ...prev,
      narrationOptions: [...narrationOptions, val],
    }));
    setNewNarration("");
  };

  const deleteNarration = (idx: number) => {
    setSettings((prev) => ({
      ...prev,
      narrationOptions: narrationOptions.filter((_, i) => i !== idx),
    }));
  };

  const saveNarration = (idx: number) => {
    const val = editNarrationVal.trim();
    if (!val) return;
    const updated = [...narrationOptions];
    updated[idx] = val;
    setSettings((prev) => ({ ...prev, narrationOptions: updated }));
    setEditNarrationIdx(null);
  };

  return (
    <div className="max-w-lg">
      <h2 className="font-semibold text-lg mb-6">Business Settings</h2>
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <Label>Website Name</Label>
          <Input
            className="mt-1 rounded-xl"
            placeholder="Creamy Delight By F.K"
            value={settings.websiteName ?? ""}
            onChange={(e) =>
              setSettings({ ...settings, websiteName: e.target.value })
            }
            data-ocid="settings.input"
          />
          <p className="text-xs text-muted-foreground mt-1">
            This name appears in the footer and contact section.
          </p>
        </div>

        <div>
          <Label>Website Description</Label>
          <Textarea
            className="mt-1 rounded-xl"
            rows={8}
            placeholder="Write the full homepage description here. Press Enter for new paragraphs."
            value={settings.websiteDescription ?? ""}
            onChange={(e) =>
              setSettings({ ...settings, websiteDescription: e.target.value })
            }
            data-ocid="settings.textarea"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Whatever you write here will be shown on the homepage. Press Enter
            to create new paragraphs. Leave empty to show nothing.
          </p>
        </div>

        <div>
          <Label>Contact Number</Label>
          <Input
            className="mt-1 rounded-xl"
            placeholder="+91 98765 43210"
            value={settings.contactNumber}
            onChange={(e) =>
              setSettings({ ...settings, contactNumber: e.target.value })
            }
            data-ocid="settings.input"
          />
        </div>
        <div>
          <Label>Email ID</Label>
          <Input
            type="email"
            className="mt-1 rounded-xl"
            placeholder="bakery@example.com"
            value={settings.emailId}
            onChange={(e) =>
              setSettings({ ...settings, emailId: e.target.value })
            }
            data-ocid="settings.input"
          />
        </div>
        <div>
          <Label>Business Address</Label>
          <Textarea
            className="mt-1 rounded-xl"
            rows={2}
            placeholder="123, Baker Street, Mumbai"
            value={settings.businessAddress}
            onChange={(e) =>
              setSettings({ ...settings, businessAddress: e.target.value })
            }
            data-ocid="settings.textarea"
          />
        </div>

        <div>
          <Label>Terms &amp; Conditions</Label>
          <Textarea
            className="mt-1 rounded-xl"
            rows={4}
            placeholder="E.g. All orders are freshly prepared after confirmation..."
            value={settings.termsConditions ?? ""}
            onChange={(e) =>
              setSettings({ ...settings, termsConditions: e.target.value })
            }
            data-ocid="settings.textarea"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Displayed in the website footer under Terms &amp; Conditions.
          </p>
        </div>

        <div className="pt-2">
          <h3 className="font-semibold mb-3">Payment Details</h3>
          <div>
            <Label>UPI ID</Label>
            <Input
              className="mt-1 rounded-xl font-mono"
              placeholder="yourname@upi"
              value={settings.upiId}
              onChange={(e) =>
                setSettings({ ...settings, upiId: e.target.value })
              }
              data-ocid="settings.input"
            />
          </div>

          <div className="mt-4">
            <Label>UPI QR Code</Label>
            <div className="mt-1 flex items-center gap-3">
              <button
                type="button"
                onClick={() => qrInputRef.current?.click()}
                className="px-4 py-2 border border-border rounded-xl text-sm hover:bg-muted transition-colors"
                data-ocid="settings.upload_button"
              >
                {settings.upiQrCode ? "Change QR Code" : "Upload QR Code"}
              </button>
              <input
                ref={qrInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleQrChange}
              />
              {settings.upiQrCode && (
                <div className="relative">
                  <img
                    src={settings.upiQrCode}
                    alt="UPI QR"
                    className="h-16 w-16 object-contain rounded-lg border border-border"
                  />
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, upiQrCode: "" })}
                    className="absolute -top-1.5 -right-1.5 bg-destructive text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Narration Options */}
        <div className="pt-2">
          <h3 className="font-semibold mb-3">Special Instruction Options</h3>
          <p className="text-xs text-muted-foreground mb-3">
            These options appear on the checkout page for customers to select.
          </p>
          <div className="flex gap-2 mb-3">
            <Input
              placeholder="Add new option (e.g. No Sugar)"
              className="rounded-xl"
              value={newNarration}
              onChange={(e) => setNewNarration(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" &&
                (() => {
                  e.preventDefault();
                  addNarration();
                })()
              }
              data-ocid="settings.input"
            />
            <Button
              type="button"
              onClick={addNarration}
              className="bg-primary text-primary-foreground rounded-xl shrink-0"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="bg-muted/50 rounded-xl overflow-hidden">
            {narrationOptions.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                No options yet.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {narrationOptions.map((opt, i) => (
                  <li
                    key={opt}
                    className="flex items-center justify-between px-4 py-2"
                  >
                    {editNarrationIdx === i ? (
                      <div className="flex items-center gap-2 flex-1">
                        <Input
                          className="rounded-lg h-8 text-sm"
                          value={editNarrationVal}
                          onChange={(e) => setEditNarrationVal(e.target.value)}
                          onKeyDown={(e) =>
                            e.key === "Enter" && saveNarration(i)
                          }
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => saveNarration(i)}
                          className="p-1 text-green-600 hover:bg-green-50 rounded"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditNarrationIdx(null)}
                          className="p-1 text-muted-foreground hover:bg-muted rounded"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="text-sm">{opt}</span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditNarrationIdx(i);
                              setEditNarrationVal(opt);
                            }}
                            className="p-1.5 rounded hover:bg-muted"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteNarration(i)}
                            className="p-1.5 rounded hover:bg-muted text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <Button
          type="submit"
          className="bg-primary text-primary-foreground rounded-xl mt-2"
          data-ocid="settings.submit_button"
        >
          Save Settings
        </Button>
      </form>

      <Separator className="my-8" />

      {/* Change Admin Password */}
      <div>
        <h2 className="font-semibold text-lg mb-2 flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-primary" />
          Change Admin Password
        </h2>
        <p className="text-sm text-muted-foreground mb-4">
          Update the admin login password.
        </p>
        <form onSubmit={handleAdminPasswordChange} className="space-y-4">
          <div>
            <Label>Current Password</Label>
            <Input
              type="password"
              className="mt-1 rounded-xl"
              placeholder="Enter current password"
              value={adminPwForm.currentPassword}
              onChange={(e) =>
                setAdminPwForm({
                  ...adminPwForm,
                  currentPassword: e.target.value,
                })
              }
              data-ocid="settings.input"
            />
          </div>
          <div>
            <Label>New Password</Label>
            <Input
              type="password"
              className="mt-1 rounded-xl"
              placeholder="Min. 6 characters"
              value={adminPwForm.newPassword}
              onChange={(e) =>
                setAdminPwForm({ ...adminPwForm, newPassword: e.target.value })
              }
              data-ocid="settings.input"
            />
          </div>
          <div>
            <Label>Confirm New Password</Label>
            <Input
              type="password"
              className="mt-1 rounded-xl"
              placeholder="Repeat new password"
              value={adminPwForm.confirmPassword}
              onChange={(e) =>
                setAdminPwForm({
                  ...adminPwForm,
                  confirmPassword: e.target.value,
                })
              }
              data-ocid="settings.input"
            />
          </div>
          <Button
            type="submit"
            className="bg-primary text-primary-foreground rounded-xl"
            data-ocid="settings.submit_button"
          >
            Change Password
          </Button>
        </form>
      </div>
    </div>
  );
}

function CustomersTab() {
  const { data: users } = useUsers();
  const { data: activities } = useCustomerActivities();
  const { data: orders } = useOrders();
  const deleteUser = useDeleteUser();
  const [ledgerUser, setLedgerUser] = useState<UserType | null>(null);

  const enrichedUsers = (users ?? []).map((u) => {
    const activity = (activities ?? []).find((a) => a.mobile === u.mobile);
    const userOrders = (orders ?? []).filter(
      (o) => o.customerMobile === u.mobile,
    );
    return {
      ...u,
      visitCount: activity?.visitCount ?? 0,
      lastLoginDate: activity?.lastLoginDate ?? null,
      orderCount: userOrders.length,
    };
  });

  const handleDelete = async (mobile: string, name: string) => {
    if (!confirm(`Delete account for ${name}? This cannot be undone.`)) return;
    try {
      await deleteUser.mutateAsync(mobile);
      toast.success("Customer deleted.");
    } catch {
      toast.error("Failed to delete customer.");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-lg">Customer Management</h2>
        <Button
          variant="outline"
          className="rounded-xl gap-1.5"
          onClick={() => {
            const header = "Name,Mobile Number,Email,Address";
            const rows = (users ?? []).map(
              (u) => `"${u.name}","${u.mobile}","${u.email ?? ""}",""`,
            );
            downloadCSV("customers_export.csv", [header, ...rows].join("\n"));
          }}
          data-ocid="admin.secondary_button"
        >
          <Download className="h-4 w-4" />
          Download Customers
        </Button>
      </div>
      <div className="bg-card rounded-2xl shadow-card overflow-hidden">
        <Table data-ocid="admin.table">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Mobile</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Visits</TableHead>
              <TableHead>Last Login</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {enrichedUsers.map((u, i) => (
              <TableRow key={u.mobile} data-ocid={`admin.row.${i + 1}`}>
                <TableCell className="font-medium">{u.name}</TableCell>
                <TableCell className="font-mono text-sm">{u.mobile}</TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {u.email ?? "-"}
                </TableCell>
                <TableCell>{u.orderCount}</TableCell>
                <TableCell>{u.visitCount}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {u.lastLoginDate
                    ? new Date(u.lastLoginDate).toLocaleDateString("en-IN")
                    : "-"}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-lg text-xs"
                      onClick={() => setLedgerUser(u)}
                      data-ocid={`admin.view_button.${i + 1}`}
                    >
                      Ledger
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="rounded-lg text-destructive hover:text-destructive"
                      onClick={() => handleDelete(u.mobile, u.name)}
                      data-ocid={`admin.delete_button.${i + 1}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {(users ?? []).length === 0 && (
          <div
            className="py-12 text-center text-muted-foreground"
            data-ocid="admin.empty_state"
          >
            No customers registered yet.
          </div>
        )}
      </div>
      <Dialog
        open={!!ledgerUser}
        onOpenChange={(open) => !open && setLedgerUser(null)}
      >
        {ledgerUser && (
          <CustomerLedgerModal
            user={ledgerUser}
            onClose={() => setLedgerUser(null)}
          />
        )}
      </Dialog>
    </div>
  );
}

export default function Admin() {
  const { isAdminLoggedIn, adminLogout, customer } = useAuth();
  const { data: products } = useProducts();
  const { data: orders } = useOrders();
  const { data: users } = useUsers();
  const deleteProduct = useDeleteProduct();
  const updateOrderStatus = useUpdateOrderStatus();
  const deleteOrder = useDeleteOrder();
  const [editProduct, setEditProduct] = useState<ProductWithId | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editOrder, setEditOrder] = useState<OrderType | null>(null);

  // If a normal customer is logged in but tries to access /admin, show Access Denied
  if (!isAdminLoggedIn && customer) {
    return (
      <main className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h1 className="font-display text-3xl font-bold text-destructive mb-2">
            Access Denied
          </h1>
          <p className="text-muted-foreground">
            You do not have permission to access this page.
          </p>
        </div>
      </main>
    );
  }
  if (!isAdminLoggedIn) return <AdminLogin />;

  const LAST_SEEN_KEY = "bakery_admin_last_seen_orders";
  const lastSeenCount = Number.parseInt(
    localStorage.getItem(LAST_SEEN_KEY) ?? "0",
    10,
  );
  const currentOrderCount = orders?.length ?? 0;
  const newOrdersBadge = Math.max(0, currentOrderCount - lastSeenCount);

  const handleOrdersTabClick = () => {
    localStorage.setItem(LAST_SEEN_KEY, String(currentOrderCount));
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    try {
      await deleteProduct.mutateAsync(id);
      toast.success("Product deleted.");
    } catch {
      toast.error("Failed to delete.");
    }
  };

  const handleDeleteOrder = async (id: string) => {
    if (!confirm("Delete this order? This cannot be undone.")) return;
    try {
      await deleteOrder.mutateAsync(id);
      toast.success("Order deleted.");
    } catch {
      toast.error("Failed to delete order.");
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Creamy Delight By F.K
          </p>
        </div>
        <Button
          variant="outline"
          onClick={adminLogout}
          className="rounded-xl"
          data-ocid="admin.secondary_button"
        >
          <LogOut className="h-4 w-4 mr-2" /> Logout
        </Button>
      </div>

      <Tabs defaultValue="products">
        <TabsList className="bg-muted rounded-xl mb-6 flex-wrap h-auto gap-1">
          <TabsTrigger
            value="products"
            className="rounded-lg"
            data-ocid="admin.tab"
          >
            Products ({products?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger
            value="categories"
            className="rounded-lg"
            data-ocid="admin.tab"
          >
            Categories
          </TabsTrigger>
          <TabsTrigger
            value="orders"
            className="rounded-lg relative"
            data-ocid="admin.tab"
            onClick={handleOrdersTabClick}
          >
            <span>Orders ({orders?.length ?? 0})</span>
            {newOrdersBadge > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center bg-destructive text-white text-xs font-bold rounded-full min-w-[18px] h-[18px] px-1">
                {newOrdersBadge}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="customers"
            className="rounded-lg"
            data-ocid="admin.tab"
          >
            <Users className="h-4 w-4 mr-1.5" />
            Customers ({users?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger
            value="settings"
            className="rounded-lg"
            data-ocid="admin.tab"
          >
            <Settings className="h-4 w-4 mr-1.5" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-lg">All Products</h2>
            <Button
              onClick={() => setShowAddModal(true)}
              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl"
              data-ocid="admin.primary_button"
            >
              <Plus className="h-4 w-4 mr-2" /> Add Product
            </Button>
          </div>
          <div className="bg-card rounded-2xl shadow-card overflow-hidden">
            <Table data-ocid="admin.table">
              <TableHeader>
                <TableRow>
                  <TableHead>Image</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(products ?? []).map((p, i) => (
                  <TableRow key={p.id} data-ocid={`admin.row.${i + 1}`}>
                    <TableCell>
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="h-10 w-10 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="h-10 w-10 bg-accent/30 rounded-lg flex items-center justify-center text-lg">
                          🍰
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{p.name}</div>
                      <div className="text-xs text-muted-foreground line-clamp-1">
                        {p.description}
                      </div>
                    </TableCell>
                    <TableCell>{p.category}</TableCell>
                    <TableCell className="font-medium">
                      ₹{p.price.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={
                          p.inStock
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }
                      >
                        {p.inStock ? "In Stock" : "Out of Stock"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditProduct(p)}
                          className="rounded-lg"
                          data-ocid={`admin.edit_button.${i + 1}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(p.id)}
                          className="rounded-lg text-destructive hover:text-destructive"
                          data-ocid={`admin.delete_button.${i + 1}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {(products ?? []).length === 0 && (
              <div
                className="py-12 text-center text-muted-foreground"
                data-ocid="admin.empty_state"
              >
                No products yet. Add your first product!
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="categories">
          <CategoriesTab />
        </TabsContent>

        <TabsContent value="orders">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="font-semibold text-lg">All Orders</h2>
            {newOrdersBadge > 0 && (
              <span className="flex items-center gap-1 text-xs bg-destructive/10 text-destructive px-2.5 py-1 rounded-full font-semibold">
                <Bell className="h-3.5 w-3.5" />
                {newOrdersBadge} new
              </span>
            )}
          </div>
          <div className="bg-card rounded-2xl shadow-card overflow-x-auto">
            <Table data-ocid="admin.table">
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Update</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(orders ?? []).map((order, i) => (
                  <TableRow key={order.id} data-ocid={`admin.row.${i + 1}`}>
                    <TableCell className="font-mono text-xs font-medium">
                      #{order.id}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{order.customerName}</div>
                      <div className="text-xs text-muted-foreground">
                        {order.customerMobile}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {order.address}, {order.city}
                      </div>
                      {order.specialInstructions && (
                        <div className="text-xs text-amber-600 mt-0.5">
                          📝 {order.specialInstructions}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>{order.items.length} item(s)</TableCell>
                    <TableCell className="font-medium">
                      ₹{order.totalAmount.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <Badge variant="outline" className="text-xs w-fit">
                          {order.paymentMethod === "cod" ? "COD" : "UPI"}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`text-xs w-fit ${
                            order.paymentStatus === "paid" ||
                            order.paymentStatus?.includes("Verification")
                              ? "text-green-600 border-green-300"
                              : "text-yellow-600 border-yellow-300"
                          }`}
                        >
                          {order.paymentStatus ?? "Pending"}
                        </Badge>
                        {order.paymentMethod === "upi" &&
                          order.transactionId && (
                            <span className="text-xs font-mono text-muted-foreground">
                              TXN: {order.transactionId}
                            </span>
                          )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full ${
                          STATUS_COLORS[order.status] ?? "bg-muted"
                        }`}
                      >
                        {order.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Select
                        defaultValue={order.status}
                        onValueChange={(v) =>
                          updateOrderStatus
                            .mutateAsync({ id: order.id, status: v })
                            .then(() => toast.success("Status updated!"))
                        }
                      >
                        <SelectTrigger
                          className="w-32 h-8 text-xs rounded-lg"
                          data-ocid="admin.select"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="processing">Processing</SelectItem>
                          <SelectItem value="delivered">Delivered</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="rounded-lg"
                          onClick={() => setEditOrder(order)}
                          data-ocid={`admin.edit_button.${i + 1}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="rounded-lg text-destructive hover:text-destructive"
                          onClick={() => handleDeleteOrder(order.id)}
                          data-ocid={`admin.delete_button.${i + 1}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {(orders ?? []).length === 0 && (
              <div
                className="py-12 text-center text-muted-foreground"
                data-ocid="admin.empty_state"
              >
                No orders yet.
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="customers">
          <CustomersTab />
        </TabsContent>

        <TabsContent value="settings">
          <SettingsTab />
        </TabsContent>
      </Tabs>

      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        {showAddModal && (
          <ProductModal product={null} onClose={() => setShowAddModal(false)} />
        )}
      </Dialog>
      <Dialog
        open={!!editProduct}
        onOpenChange={(open) => !open && setEditProduct(null)}
      >
        {editProduct && (
          <ProductModal
            product={editProduct}
            onClose={() => setEditProduct(null)}
          />
        )}
      </Dialog>
      <Dialog
        open={!!editOrder}
        onOpenChange={(open) => !open && setEditOrder(null)}
      >
        {editOrder && (
          <EditOrderModal
            order={editOrder}
            onClose={() => setEditOrder(null)}
          />
        )}
      </Dialog>
    </main>
  );
}
