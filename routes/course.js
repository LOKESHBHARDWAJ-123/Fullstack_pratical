const express = require("express");
const router = express.Router();
const Course = require("../models/course");
const { isLoggedIn } = require("../middleware");

// GET /courses — list all courses
router.get("/", async (req, res) => {
  try {
    const courses = await Course.find({});
    res.render("courses/index", { courses });
  } catch (err) {
    req.flash("error", err.message);
    res.redirect("/");
  }
});

// GET /course/new — show create form
router.get("/new", isLoggedIn, (req, res) => {
  res.render("courses/new");
});

// POST /courses — create course
router.post("/", isLoggedIn, async (req, res) => {
  try {
    const { courseName, price, image, duration, courseStartDate } = req.body;
    const course = new Course({ courseName, price, image, duration, courseStartDate });
    await course.save();
    req.flash("success", `Course "${course.courseName}" created successfully!`);
    res.redirect("/courses");
  } catch (err) {
    req.flash("error", err.message);
    res.redirect("/course/new");
  }
});

// GET /courses/:id — show single course
router.get("/:id", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      req.flash("error", "Course not found.");
      return res.redirect("/courses");
    }
    res.render("courses/show", { course });
  } catch (err) {
    req.flash("error", err.message);
    res.redirect("/courses");
  }
});

// GET /courses/:id/edit — show edit form
router.get("/:id/edit", isLoggedIn, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      req.flash("error", "Course not found.");
      return res.redirect("/courses");
    }
    res.render("courses/edit", { course });
  } catch (err) {
    req.flash("error", err.message);
    res.redirect("/courses");
  }
});

// PUT /courses/:id — update course (courseName cannot change)
router.put("/:id", isLoggedIn, async (req, res) => {
  try {
    const { price, image, duration, courseStartDate } = req.body;
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { price, image, duration, courseStartDate },
      { new: true, runValidators: true }
    );
    if (!course) {
      req.flash("error", "Course not found.");
      return res.redirect("/courses");
    }
    req.flash("success", "Course updated successfully!");
    res.redirect(`/courses/${course._id}`);
  } catch (err) {
    req.flash("error", err.message);
    res.redirect(`/courses/${req.params.id}/edit`);
  }
});

// DELETE /courses/:id — delete course
router.delete("/:id", isLoggedIn, async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    req.flash("success", "Course deleted successfully!");
    res.redirect("/courses");
  } catch (err) {
    req.flash("error", err.message);
    res.redirect("/courses");
  }
});

module.exports = router;
