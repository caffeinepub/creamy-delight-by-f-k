import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Types
  type Product = {
    name : Text;
    description : Text;
    price : Float;
    category : Text;
    imageUrl : Text;
    inStock : Bool;
  };

  module Product {
    public func compare(product1 : Product, product2 : Product) : Order.Order {
      Text.compare(product1.name, product2.name);
    };

    public func compareById(product1 : Product, product2 : Product) : Order.Order {
      switch (Text.compare(product1.name, product2.name)) {
        case (#equal) { Float.compare(product1.price, product2.price) };
        case (order) { order };
      };
    };
  };

  type OrderItem = {
    productId : Nat;
    name : Text;
    price : Float;
    quantity : Nat;
  };

  type OrderType = {
    customerName : Text;
    customerEmail : Text;
    items : [OrderItem];
    totalAmount : Float;
    status : Text;
    createdAt : Int;
    owner : Principal;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
  };

  // Stable Persistent State
  let products = Map.empty<Nat, Product>();
  let orders = Map.empty<Nat, OrderType>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Initialization for auth system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ID Counters (stable)
  var nextProductId = 1;
  var nextOrderId = 1;

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Initialize with sample products
  public shared ({ caller }) func initializeSampleData() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can initialize data");
    };
    if (products.size() > 0) { Runtime.trap("Products already initialized") };

    let sampleProducts = [
      {
        name = "Sourdough Bread";
        description = "Crusty sourdough loaf";
        price = 4.99;
        category = "Bread";
        imageUrl = "https://example.com/images/sourdough.jpg";
        inStock = true;
      },
      {
        name = "Chocolate Cake";
        description = "Rich chocolate layer cake";
        price = 19.99;
        category = "Cakes";
        imageUrl = "https://example.com/images/chocolate-cake.jpg";
        inStock = true;
      },
      {
        name = "Butter Croissant";
        description = "Flaky French croissant";
        price = 2.49;
        category = "Pastries";
        imageUrl = "https://example.com/images/croissant.jpg";
        inStock = true;
      },
      {
        name = "Cinnamon Roll";
        description = "Sweet cinnamon pastry";
        price = 3.49;
        category = "Pastries";
        imageUrl = "https://example.com/images/cinnamon-roll.jpg";
        inStock = true;
      },
      {
        name = "Cheesecake";
        description = "Classic New York cheesecake";
        price = 16.99;
        category = "Cakes";
        imageUrl = "https://example.com/images/cheesecake.jpg";
        inStock = true;
      },
      {
        name = "Whole Wheat Bread";
        description = "Healthy wheat loaf";
        price = 3.99;
        category = "Bread";
        imageUrl = "https://example.com/images/wheat-bread.jpg";
        inStock = true;
      },
      {
        name = "Blueberry Muffin";
        description = "Muffin with fresh blueberries";
        price = 2.99;
        category = "Pastries";
        imageUrl = "https://example.com/images/muffin.jpg";
        inStock = true;
      },
      {
        name = "Banana Bread";
        description = "Moist banana loaf";
        price = 5.99;
        category = "Bread";
        imageUrl = "https://example.com/images/banana-bread.jpg";
        inStock = true;
      },
      {
        name = "Carrot Cake";
        description = "Carrot cake with cream cheese";
        price = 17.99;
        category = "Cakes";
        imageUrl = "https://example.com/images/carrot-cake.jpg";
        inStock = true;
      },
    ];

    for (product in sampleProducts.values()) {
      products.add(nextProductId, product);
      nextProductId += 1;
    };
  };

  // Product Functions

  public shared ({ caller }) func addProduct(product : Product) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    products.add(nextProductId, product);
    let productId = nextProductId;
    nextProductId += 1;
    productId;
  };

  public shared ({ caller }) func updateProduct(id : Nat, product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    if (not products.containsKey(id)) { Runtime.trap("Product not found") };
    products.add(id, product);
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    if (not products.containsKey(id)) { Runtime.trap("Product not found") };
    products.remove(id);
  };

  public query ({ caller }) func getProduct(id : Nat) : async ?Product {
    products.get(id);
  };

  public query ({ caller }) func listProducts() : async [Product] {
    products.values().toArray().sort();
  };

  // Order Functions

  public shared ({ caller }) func createOrder(customerName : Text, customerEmail : Text, items : [OrderItem]) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create orders");
    };
    if (items.size() == 0) { Runtime.trap("Order must have at least one item") };

    // Calculate total amount
    var total : Float = 0;
    for (item in items.values()) {
      total += item.price * item.quantity.toInt().toFloat();
    };

    let order : OrderType = {
      customerName = customerName;
      customerEmail = customerEmail;
      items;
      totalAmount = total;
      status = "New";
      createdAt = Time.now();
      owner = caller;
    };

    orders.add(nextOrderId, order);
    let orderId = nextOrderId;
    nextOrderId += 1;
    orderId;
  };

  public query ({ caller }) func listOrders() : async [OrderType] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can list all orders");
    };
    orders.values().toArray();
  };

  public query ({ caller }) func getOrder(id : Nat) : async ?OrderType {
    switch (orders.get(id)) {
      case (null) { null };
      case (?order) {
        if (caller != order.owner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        ?order;
      };
    };
  };

  public shared ({ caller }) func updateOrderStatus(id : Nat, status : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    switch (orders.get(id)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder : OrderType = {
          customerName = order.customerName;
          customerEmail = order.customerEmail;
          items = order.items;
          totalAmount = order.totalAmount;
          status;
          createdAt = order.createdAt;
          owner = order.owner;
        };
        orders.add(id, updatedOrder);
      };
    };
  };

  public query ({ caller }) func getProductsByCategory(category : Text) : async [Product] {
    let filtered = products.values().toArray().filter(func(p) { p.category == category });
    filtered.sort();
  };

  public query ({ caller }) func searchProducts(term : Text) : async [Product] {
    let lowerTerm = term.toLower();
    let filtered = products.values().toArray().filter(
      func(p) {
        p.name.toLower().contains(#text lowerTerm) or p.description.toLower().contains(#text lowerTerm);
      }
    );
    filtered.sort();
  };

  // Authentication (for frontend, actual logic handled in prefab component)
  public query ({ caller }) func verifyAdmin(username : Text, password : Text) : async Bool {
    username == "admin" and password == "admin123";
  };
};
