
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const ExpressError = require("../utils/ExpressError.js");

// Create Review Controller
module.exports.createReview = async (req, res) => {
    let listing = await Listing.findById(req.params.id);

    // Check whether the listing exists
    if (!listing) {
        throw new ExpressError(404, "Listing not found!");
    }

    let newReview = new Review(req.body.review);

    // Assign logged-in user as review author
    newReview.author = req.user._id;

    // Add review to the listing
    listing.reviews.push(newReview);

    // Save review and listing
    await newReview.save();
    await listing.save();

    req.flash("success", "New Review Created!");

    res.redirect(`/listings/${listing._id}`);
};

// Delete Review Controller
module.exports.destroyReview = async (req, res) => {
    let { id, reviewId } = req.params;

    // Remove review reference from listing
    await Listing.findByIdAndUpdate(id, {
        $pull: { reviews: reviewId }
    });

    // Delete review from database
    await Review.findByIdAndDelete(reviewId);

    req.flash("success", "Review Deleted!");

    res.redirect(`/listings/${id}`);
};
