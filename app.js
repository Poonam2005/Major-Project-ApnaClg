
if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingsRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const port = Number(process.env.PORT) || 3000;

// ✅ FIXED: correct env variable
const dbUrl = process.env.DB_URL;

// DB connection
async function main() {
    try {
        await mongoose.connect(dbUrl);
        console.log("✅ connected to DB");
    } catch (err) {
        console.log("❌ DB connection error:", err);
    }
}

mongoose.connection.on("connected", () => {
    console.log("🔥 Mongoose connected");
});
main();
// View engine setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));

console.log("DB configured:", Boolean(process.env.DB_URL));

// ✅ FIXED spelling
const sessionOptions = {
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: "lax",
    },
};

app.use(session(sessionOptions));
app.use(flash());

// Passport config
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Flash + user middleware
app.use((req, res, next) => {
    const flashSuccess = req.flash("success") || [];
    const flashError = req.flash("error") || [];
    const querySuccess = req.query.success ? [req.query.success] : [];
    const queryError = req.query.error ? [req.query.error] : [];

    res.locals.success = [...flashSuccess, ...querySuccess];
    res.locals.error = [...flashError, ...queryError];
    res.locals.currUser = req.user || null;
    next();
});

// Routes
app.get("/", (req, res) => {
    res.redirect("/listings");
});

app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/", userRouter);

// 404 handler
app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) {
        return next(err);
    }
    let { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("error.ejs", { message });
});

// Server start
app.listen(port, () => {
    console.log(`server is listening to port ${port}`);
    console.log(`Open http://localhost:${port}/listings`);
});

