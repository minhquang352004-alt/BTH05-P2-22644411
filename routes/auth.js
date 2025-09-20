const express = require("express");
const User = require("../models/User");

const router = express.Router();

// Register new user
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = new User({ username, password });
    await user.save();
    res.json({ message: "User registered successfully" });
  } catch (err) {
    res.status(400).json({ error: "User registration failed", details: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user || !await user.comparePassword(password)) {
      return res.status(400).json({ message: "Invalid username or password" });
    }
    req.session.userId = user._id; // save session

    //create a cookie
     res.cookie("sid", req.sessionID, {
      httpOnly: true,    // chống JS đọc cookie
      secure: false,    // chỉ gửi cookie qua HTTPS
      maxAge: 1000 * 60 * 60 // 1h
    });

    res.json({ message: "Logged in successfully" });
  } catch (err) {
    res.status(500).json({ error: "Login failed" });
  }
});

// Logout
router.post("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ message: "Logout failed" });
    // Clear cookie
    res.clearCookie("sid");
    
    res.json({ message: "Logged out successfully" });
  });
});

// Protected route
router.get("/profile", async (req, res) => {
  if (!req.session.userId){
    return res.status(401).json({ message: "Unauthorized" });
  } 
  const user = await User.findById(req.session.userId).select("-password");
  res.json(user);
});

module.exports = router;
