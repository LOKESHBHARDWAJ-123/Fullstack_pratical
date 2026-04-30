const express = require("express");
const router = express.Router();
const passport = require("passport");
const User = require("../models/user");

// GET /register — show register form
router.get("/register", (req, res) => {
  res.render("auth/register");
});

// POST /register — create new user
router.post("/register", async (req, res) => {
  try {
    const { username, gender, number, password } = req.body;
    const newUser = new User({ username, gender, number });
    const registeredUser = await User.register(newUser, password);
    req.login(registeredUser, (err) => {
      if (err) {
        req.flash("error", err.message);
        return res.redirect("/register");
      }
      req.flash("success", `Welcome, ${registeredUser.username}!`);
      res.redirect("/courses");
    });
  } catch (err) {
    req.flash("error", err.message);
    res.redirect("/register");
  }
});

// GET /login — show login form
router.get("/login", (req, res) => {
  res.render("auth/login");
});

// POST /login — authenticate user
router.post(
  "/login",
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  (req, res) => {
    req.flash("success", `Welcome back, ${req.user.username}!`);
    const redirectUrl = req.session.returnTo || "/courses";
    delete req.session.returnTo;
    res.redirect(redirectUrl);
  }
);

// GET /logout — destroy session
router.get("/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      req.flash("error", err.message);
      return res.redirect("/courses");
    }
    req.flash("success", "Logged out successfully!");
    res.redirect("/login");
  });
});

module.exports = router;
