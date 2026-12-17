
const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");

const {
    isLoggedIn,
    isOwner,
    validateListing
} = require("../middleware.js");

const listingController = require("../controllers/listings.js");


// ==========================================
// MULTER CONFIGURATION
// ==========================================

const multer = require("multer");

const upload = multer({

    // Store uploaded image temporarily in memory
    storage: multer.memoryStorage(),

    // Limit uploaded image size to 5 MB
    limits: {

        fileSize: 5 * 1024 * 1024,

        files: 1

    },

    // Allow only supported image formats
    fileFilter: (req, file, cb) => {

        const allowedTypes = [

            "image/jpeg",

            "image/png",

            "image/webp"

        ];

        if (allowedTypes.includes(file.mimetype)) {

            cb(null, true);

        } else {

            cb(new ExpressError(
                400,
                "Only JPG, JPEG, PNG and WEBP images are allowed!"
            ));

        }

    }

});


// ==========================================
// INDEX AND CREATE ROUTES
// ==========================================

router
    .route("/")
    .get(wrapAsync(listingController.index))
    .post(
        isLoggedIn,

        upload.single("listing[image]"),

        validateListing,

        wrapAsync(listingController.createListing)
    );


// ==========================================
// NEW ROUTE
// ==========================================

router.get(
    "/new",
    isLoggedIn,
    listingController.renderNewForm
);


// ==========================================
// SHOW, UPDATE AND DELETE ROUTES
// ==========================================

router
    .route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(
        isLoggedIn,

        isOwner,

        upload.single("listing[image]"),

        validateListing,

        wrapAsync(listingController.updateListing)
    )
    .delete(
        isLoggedIn,

        isOwner,

        wrapAsync(listingController.destroyListing)
    );


// ==========================================
// EDIT ROUTE
// ==========================================

router.get(
    "/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.renderEditForm)
);


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = router;
