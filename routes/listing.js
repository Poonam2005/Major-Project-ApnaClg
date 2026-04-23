const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const {isLoggedIn,validateListing} = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer  = require('multer');
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage });


router
.route("/")
.get(wrapAsync(listingController.index))   // index route
.post(                                     // create route
    isLoggedIn,
    upload.single('listing[image]'),
    validateListing,
    wrapAsync(listingController.createListing)
);


//New Route
router.get("/new",isLoggedIn, listingController.renderNewForm);

router
.route("/:id")
.get(wrapAsync(listingController.showListing)) // show route
.put(isLoggedIn, upload.single('listing[image]'),validateListing, wrapAsync(listingController.updateListing))  // update route
.delete( isLoggedIn,wrapAsync(listingController.destroyListing));  // delete route

router.post(
    "/:id",
    isLoggedIn,
    upload.single('listing[image]'),
    validateListing,
    wrapAsync(listingController.updateListing)
);


//Edit Route
router.get("/:id/edit", isLoggedIn, wrapAsync(listingController.renderEditForm));





module.exports = router;
