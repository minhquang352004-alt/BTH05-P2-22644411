const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const authRoutes = require("./routes/auth");
const cookieParser = require("cookie-parser")

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());

//MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/sessionAuth", {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Session setup
app.use(
  session({
    secret: "mysecretkey", // change to env var in production
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: "mongodb://127.0.0.1:27017/sessionAuth" }),
    cookie: {
      httpOnly: true, // prevents JS access
      secure: false, // set to true if using HTTPS
      maxAge: 1000 * 60 * 60 // 1 hour
    } 
  })
);

// Routes
app.use("/api/auth", authRoutes);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});