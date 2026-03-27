// ---------------------------------------------------------------------------
// localStore.ts  –  primary data layer for Creamy Delight
// All data lives in localStorage so it works offline without ICP actor calls.
// ---------------------------------------------------------------------------

export interface LocalProduct {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  inStock: boolean;
}

export interface LocalOrderItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export interface LocalOrder {
  id: string;
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  address: string;
  city: string;
  pincode: string;
  items: LocalOrderItem[];
  totalAmount: number;
  paymentMethod: "cod" | "upi";
  paymentStatus: string;
  status: string;
  createdAt: string; // ISO date string
  specialInstructions?: string;
  transactionId?: string;
}

export interface AdminSettings {
  websiteName: string;
  contactNumber: string;
  emailId: string;
  businessAddress: string;
  upiId: string;
  upiQrCode: string; // base64 data URL or empty
  websiteDescription: string;
  narrationOptions: string[];
  termsConditions: string;
}

export interface CustomerActivity {
  mobile: string;
  visitCount: number;
  lastLoginDate: string; // ISO string
}

export interface StoredUser {
  name: string;
  mobile: string;
  email?: string;
  password: string;
  address?: string;
}

// ----- Keys -----
const PRODUCTS_KEY = "bakery_products_v2";
const ORDERS_KEY = "bakery_orders_v2";
const SETTINGS_KEY = "bakery_admin_settings";
const USERS_KEY = "bakery_users";
const CUSTOMER_ACTIVITY_KEY = "bakery_customer_activity";
const ADMIN_PASSWORD_KEY = "bakery_admin_password";

const DEFAULT_SETTINGS: AdminSettings = {
  websiteName: "Creamy Delight By F.K",
  contactNumber: "",
  emailId: "",
  businessAddress: "",
  upiId: "",
  upiQrCode: "",
  websiteDescription:
    "Creamy Delight By F.K is a modern premium bakery offering freshly baked cakes, delicious pastries, and refreshing beverages made with high-quality ingredients and utmost hygiene. Our mission is to bring sweetness to every special moment of your life. Whether it's a birthday, anniversary, or any celebration, we ensure rich taste, beautiful presentation, and complete customer satisfaction.",
  narrationOptions: ["Sugar Free", "Low Sugar", "Regular"],
  termsConditions:
    "All orders are freshly prepared after confirmation. Please allow 1 to 2 hours for order preparation. Delivery or pickup time may vary depending on order quantity and availability.",
};

const DEFAULT_PRODUCTS: LocalProduct[] = [
  {
    id: 1,
    name: "Chocolate Dream Cake",
    description: "Rich dark chocolate layers with velvety ganache frosting.",
    price: 799,
    category: "Cakes",
    imageUrl: "",
    inStock: true,
  },
  {
    id: 2,
    name: "Vanilla Bliss Cake",
    description: "Light and airy vanilla sponge with silky buttercream.",
    price: 649,
    category: "Cakes",
    imageUrl: "",
    inStock: true,
  },
  {
    id: 3,
    name: "Red Velvet Delight",
    description: "Classic red velvet with cream cheese frosting.",
    price: 899,
    category: "Cakes",
    imageUrl: "",
    inStock: true,
  },
  {
    id: 4,
    name: "Butter Croissant",
    description: "Flaky, golden croissant made with pure French butter.",
    price: 149,
    category: "Pastries",
    imageUrl: "",
    inStock: true,
  },
  {
    id: 5,
    name: "Cinnamon Roll",
    description: "Soft, pillowy cinnamon roll with warm sugar-spice filling.",
    price: 179,
    category: "Pastries",
    imageUrl: "",
    inStock: true,
  },
  {
    id: 6,
    name: "Almond Danish",
    description: "Buttery puff pastry filled with rich almond cream.",
    price: 199,
    category: "Pastries",
    imageUrl: "",
    inStock: true,
  },
  {
    id: 7,
    name: "Fresh Lemonade",
    description: "Hand-squeezed lemonade with a hint of mint.",
    price: 99,
    category: "Drinks",
    imageUrl: "",
    inStock: true,
  },
  {
    id: 8,
    name: "Iced Matcha Latte",
    description: "Premium ceremonial-grade matcha blended with oat milk.",
    price: 179,
    category: "Drinks",
    imageUrl: "",
    inStock: true,
  },
  {
    id: 9,
    name: "Berry Smoothie",
    description: "Blended mixed berries, banana, and yogurt.",
    price: 149,
    category: "Drinks",
    imageUrl: "",
    inStock: true,
  },
];

// ----- Products -----
export function getProducts(): LocalProduct[] {
  try {
    const stored = localStorage.getItem(PRODUCTS_KEY);
    if (stored) return JSON.parse(stored);
    // First run – seed defaults
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
    return DEFAULT_PRODUCTS;
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export function saveProducts(products: LocalProduct[]): void {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function addProduct(product: Omit<LocalProduct, "id">): LocalProduct {
  const products = getProducts();
  const id =
    products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;
  const newProduct: LocalProduct = { ...product, id };
  saveProducts([...products, newProduct]);
  return newProduct;
}

export function updateProduct(
  id: number,
  product: Omit<LocalProduct, "id">,
): void {
  const products = getProducts();
  saveProducts(products.map((p) => (p.id === id ? { ...product, id } : p)));
}

export function deleteProduct(id: number): void {
  saveProducts(getProducts().filter((p) => p.id !== id));
}

// ----- Orders -----
export function getOrders(): LocalOrder[] {
  try {
    const stored = localStorage.getItem(ORDERS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders: LocalOrder[]): void {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export function createOrder(
  order: Omit<LocalOrder, "id" | "createdAt" | "status" | "paymentStatus">,
): LocalOrder {
  const orders = getOrders();
  const id = `CD-${String(orders.length + 1).padStart(4, "0")}`;
  const paymentStatus =
    order.paymentMethod === "upi" ? "Paid (Verification Pending)" : "Pending";
  const newOrder: LocalOrder = {
    ...order,
    id,
    status: "pending",
    paymentStatus,
    createdAt: new Date().toISOString(),
  };
  saveOrders([newOrder, ...orders]);
  return newOrder;
}

export function updateOrderStatus(id: string, status: string): void {
  saveOrders(getOrders().map((o) => (o.id === id ? { ...o, status } : o)));
}

export function updateOrder(
  id: string,
  updates: Partial<Omit<LocalOrder, "id" | "createdAt">>,
): void {
  saveOrders(getOrders().map((o) => (o.id === id ? { ...o, ...updates } : o)));
}

export function deleteOrder(id: string): void {
  saveOrders(getOrders().filter((o) => o.id !== id));
}

export function getOrdersByMobile(mobile: string): LocalOrder[] {
  return getOrders().filter((o) => o.customerMobile === mobile);
}

// ----- Admin Settings -----
export function getAdminSettings(): AdminSettings {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    return stored
      ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) }
      : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveAdminSettings(settings: AdminSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// ----- Admin Password -----
export function getAdminPassword(): string {
  return localStorage.getItem(ADMIN_PASSWORD_KEY) ?? "admin123";
}

export function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
): boolean {
  const current = getAdminPassword();
  if (current !== currentPassword) return false;
  localStorage.setItem(ADMIN_PASSWORD_KEY, newPassword);
  return true;
}

// ----- Users -----
export function getUsers(): StoredUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function resetCustomerPassword(
  mobile: string,
  newPassword: string,
): boolean {
  const users = getUsers();
  const idx = users.findIndex((u) => u.mobile === mobile);
  if (idx === -1) return false;
  users[idx] = { ...users[idx], password: newPassword };
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return true;
}

export function deleteUser(mobile: string): void {
  const users = getUsers();
  localStorage.setItem(
    USERS_KEY,
    JSON.stringify(users.filter((u) => u.mobile !== mobile)),
  );
  // also clear session if same user is logged in
  try {
    const session = localStorage.getItem("bakery_session");
    if (session) {
      const parsed = JSON.parse(session);
      if (parsed.mobile === mobile) {
        localStorage.removeItem("bakery_session");
      }
    }
  } catch {
    // ignore
  }
}

// ----- Customer Activity -----
export function getCustomerActivities(): CustomerActivity[] {
  try {
    return JSON.parse(localStorage.getItem(CUSTOMER_ACTIVITY_KEY) || "[]");
  } catch {
    return [];
  }
}

export function recordCustomerLogin(mobile: string): void {
  const activities = getCustomerActivities();
  const existing = activities.find((a) => a.mobile === mobile);
  if (existing) {
    existing.visitCount += 1;
    existing.lastLoginDate = new Date().toISOString();
    localStorage.setItem(CUSTOMER_ACTIVITY_KEY, JSON.stringify(activities));
  } else {
    activities.push({
      mobile,
      visitCount: 1,
      lastLoginDate: new Date().toISOString(),
    });
    localStorage.setItem(CUSTOMER_ACTIVITY_KEY, JSON.stringify(activities));
  }
}

export function deleteCustomerActivity(mobile: string): void {
  const activities = getCustomerActivities().filter((a) => a.mobile !== mobile);
  localStorage.setItem(CUSTOMER_ACTIVITY_KEY, JSON.stringify(activities));
}
