const Listing = require("./models/listing.js");
const Review = require("./models/review.js");

const ExpressError = require("./utils/ExpressError.js");

const {
    listingSchema,
    reviewSchema
} = require("./schema.js");


// ==========================================
// CHECK IF USER IS LOGGED IN
// ==========================================

module.exports.isLoggedIn = (req, res, next) => {

    if (!req.isAuthenticated()) {

        // Save original page for redirection
        if (req.method === "GET") {

            req.session.redirectUrl = req.originalUrl;

        }

        req.flash(
            "error",
            "You must be logged in first!"
        );

        return res.redirect("/login");

    }

    next();

};


// ==========================================
// SAVE REDIRECT URL
// ==========================================

module.exports.saveRedirectUrl = (req, res, next) => {

    if (req.session.redirectUrl) {

        res.locals.redirectUrl =
            req.session.redirectUrl;

    }

    next();

};


// ==========================================
// CHECK IF USER IS THE LISTING OWNER
// ==========================================

module.exports.isOwner = async (req, res, next) => {

    try {

        const { id } = req.params;

        const listing = await Listing.findById(id);

        // Check if listing exists
        if (!listing) {

            req.flash(
                "error",
                "Listing does not exist!"
            );

            return res.redirect("/listings");

        }

        // Check listing ownership
        if (
            !req.user ||
            !listing.owner ||
            !listing.owner.equals(req.user._id)
        ) {

            req.flash(
                "error",
                "You are not the owner of this listing!"
            );

            return res.redirect(`/listings/${id}`);

        }

        next();

    } catch (err) {

        next(err);

    }

};


// ==========================================
// CHECK IF USER IS THE REVIEW AUTHOR
// ==========================================

module.exports.isReviewAuthor = async (req, res, next) => {

    try {

        const { id, reviewId } = req.params;

        // Check if user is authenticated
        if (!req.isAuthenticated() || !req.user) {

            req.flash(
                "error",
                "You must be logged in first!"
            );

            return res.redirect("/login");

        }

        // Find the listing
        const listing = await Listing.findById(id);

        // Check if listing exists
        if (!listing) {

            req.flash(
                "error",
                "Listing does not exist!"
            );

            return res.redirect("/listings");

        }

        // Find the review
        const review = await Review.findById(reviewId);

        // Check if review exists
        if (!review) {

            req.flash(
                "error",
                "Review does not exist!"
            );

            return res.redirect(`/listings/${id}`);

        }

        // Verify that the review belongs to this listing
        const reviewBelongsToListing =
            listing.reviews.some(
                (reviewRef) => reviewRef.equals(reviewId)
            );

        if (!reviewBelongsToListing) {

            req.flash(
                "error",
                "This review does not belong to this listing!"
            );

            return res.redirect(`/listings/${id}`);

        }

        // Verify review ownership
        if (
            !review.author ||
            !review.author.equals(req.user._id)
        ) {

            req.flash(
                "error",
                "You are not the author of this review!"
            );

            return res.redirect(`/listings/${id}`);

        }

        // User is authorized to delete the review
        next();

    } catch (err) {

        next(err);

    }

};


// ==========================================
// VALIDATE LISTING
// ==========================================

module.exports.validateListing = (req, res, next) => {

    const { error } = listingSchema.validate(req.body);

    if (error) {

        const errMsg = error.details
            .map((el) => el.message)
            .join(", ");

        throw new ExpressError(400, errMsg);

    }

    next();

};


// ==========================================
// VALIDATE REVIEW
// ==========================================

module.exports.validateReview = (req, res, next) => {

    const { error } = reviewSchema.validate(req.body);

    if (error) {

        const errMsg = error.details
            .map((el) => el.message)
            .join(", ");

        throw new ExpressError(400, errMsg);

    }

    next();

};