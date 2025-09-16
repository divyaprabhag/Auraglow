// const express = require("express");
// const cors = require("cors");
// const bodyParser = require("body-parser");
// const cookieParser = require("cookie-parser"); // ✅ Needed for cookies
// require("dotenv").config();

// const app = express();

// const corsOptions = {
//   origin: "http://localhost:5173",
//   credentials: true, // ✅ allow cookies
// };

// app.use(cors(corsOptions));
// app.use(bodyParser.json());
// app.use(cookieParser()); // ✅ parse cookies

// // Routes
// const blogRoutes = require("./routes/blogRoutes");
// const authRoutes = require("./routes/authRoutes");
// const skinRoutes = require("./routes/skinRoutes");
// const adminUserRoutes = require("./routes/adminUserRoutes");
// const productsRoutes = require("./routes/productsRoutes");
// const feedbackRoutes = require("./routes/feedbackRoutes");
// const adminRoutes = require('./routes/adminRoutes'); // Adjust path as needed

// app.use("/api/blogs", blogRoutes);
// app.use("/api/auth", authRoutes);
// app.use("/api/skin", skinRoutes);
// app.use("/api/admin", adminUserRoutes);
// app.use("/api/products", productsRoutes);
// app.use("/api/feedbacks", feedbackRoutes);
// app.use('/api/admin', adminRoutes);


// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on http://localhost:${PORT}`);
// });




const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const app = express();

// allowed origins (local + deployed frontend)
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL // set this on Render to your Netlify URL
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.use(bodyParser.json());
app.use(cookieParser());

// health check
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// Routes (note the changed admin users path)
const blogRoutes = require("./routes/blogRoutes");
const authRoutes = require("./routes/authRoutes");
const skinRoutes = require("./routes/skinRoutes");
const adminUserRoutes = require("./routes/adminUserRoutes");
const productsRoutes = require("./routes/productsRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const adminRoutes = require("./routes/adminRoutes");

app.use("/api/blogs", blogRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/skin", skinRoutes);
app.use("/api/admin/users", adminUserRoutes); // moved to /api/admin/users
app.use("/api/products", productsRoutes);
app.use("/api/feedbacks", feedbackRoutes);
app.use("/api/admin", adminRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
