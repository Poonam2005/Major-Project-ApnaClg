const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");


const userController = require("../controllers/users.js");

router
.route("/signup")
.get(userController.renderSignupForm)
.post(wrapAsync(userController.signup));

router
.route("/login")
.get(userController.renderLoginForm)
.post(
    saveRedirectUrl,
    (req, res, next) => {
        passport.authenticate("local", (err, user, info) => {
            if (err) {
                return next(err);
            }

            if (!user) {
                const errorMessage = encodeURIComponent(info?.message || "Invalid username or password.");
                return res.redirect(`/login?error=${errorMessage}`);
            }

            req.logIn(user, (loginErr) => {
                if (loginErr) {
                    return next(loginErr);
                }

                return userController.login(req, res, next);
            });
        })(req, res, next);
    }
);  

router.get("/logout",userController.logout);
module.exports = router;
