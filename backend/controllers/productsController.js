const fs = require("fs");
const path = require("path");

const productsFile = path.join(__dirname, "../data/products.json");

// 🔹 Read products.json
const readProducts = () => {
  try {
    const data = JSON.parse(fs.readFileSync(productsFile, "utf8"));

    // ✅ Ensure every product has an id
    let updated = false;
    data.forEach((p) => {
      if (!p.id) {
        p.id = Date.now() + Math.floor(Math.random() * 1000);
        updated = true;
      }
    });
    if (updated) {
      fs.writeFileSync(productsFile, JSON.stringify(data, null, 2), "utf8");
    }

    return data;
  } catch (err) {
    console.error("❌ Error reading products.json:", err.message);
    return [];
  }
};

// 🔹 Write products.json
const writeProducts = (data) => {
  fs.writeFileSync(productsFile, JSON.stringify(data, null, 2), "utf8");
};

// ✅ GET all products (Public)
exports.getProducts = (req, res) => {
  const products = readProducts();
  res.status(200).json(products);
};

// ✅ POST Add product (Admin only)
exports.addProduct = (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied: Admins only" });
  }

  const products = readProducts();
  const newProduct = {
    id: Date.now(),
    name: req.body.name,
    type: req.body.type,
    description: req.body.description,
    purpose: req.body.purpose,
    image: req.body.image,
    link: req.body.link,
    rating: req.body.rating,
    price: req.body.price,
    source: req.body.source
  };

  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
};

// ✅ PUT Update product (Admin only)
exports.updateProduct = (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied: Admins only" });
  }

  const products = readProducts();
  const index = products.findIndex((p) => String(p.id) === String(req.params.id));

  if (index === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  products[index] = { ...products[index], ...req.body };
  writeProducts(products);

  res.status(200).json(products[index]);
};

// ✅ DELETE Product (Admin only)
exports.deleteProduct = (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied: Admins only" });
  }

  const products = readProducts();
  const filtered = products.filter((p) => String(p.id) !== String(req.params.id));

  if (filtered.length === products.length) {
    return res.status(404).json({ message: "Product not found" });
  }

  writeProducts(filtered);
  res.status(200).json({ message: "Product deleted successfully" });
};
