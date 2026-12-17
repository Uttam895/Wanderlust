
const Listing = require("../models/listing.js");

const ExpressError = require("../utils/ExpressError.js");

const {
    cloudinary,
    uploadImage
} = require("../cloudConfig.js");


// ==========================================
// CLOUDINARY IMAGE CLEANUP HELPER
// ==========================================

const deleteCloudImage = async (publicId) => {

    if (!publicId) {
        return;
    }

    try {

        await cloudinary.uploader.destroy(publicId);

    } catch (err) {

        console.error(
            "Cloudinary image cleanup failed:",
            err.message
        );

    }

};


// ==========================================
// CLOUDINARY IMAGE OPTIMIZATION HELPER
// ==========================================

const optimizeImage = (image) => {

    // Support both old and current image formats
    let imageUrl =
        typeof image === "string"
            ? image
            : image?.url;

    // Use fallback image if URL is missing
    if (!imageUrl) {

        return "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee";

    }

    // Apply transformation only to Cloudinary images
    if (
        imageUrl.startsWith("https://res.cloudinary.com/") &&
        imageUrl.includes("/image/upload/")
    ) {

        imageUrl = imageUrl.replace(

            "/image/upload/",

            "/image/upload/w_300,h_200,c_fill,q_auto,f_auto/"

        );

    }

    // Existing Unsplash images remain unchanged
    return imageUrl;

};


// ==========================================
// INDEX CONTROLLER
// ==========================================

module.exports.index = async (req, res) => {

    const allListings = await Listing.find({});

    res.render("listings/index.ejs", {

        allListings

    });

};


// ==========================================
// NEW LISTING FORM CONTROLLER
// ==========================================

module.exports.renderNewForm = (req, res) => {

    res.render("listings/new.ejs");

};


// ==========================================
// SHOW LISTING CONTROLLER
// ==========================================

module.exports.showListing = async (req, res) => {

    let { id } = req.params;

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");

    if (!listing) {

        req.flash(
            "error",
            "Listing you requested for does not exist!"
        );

        return res.redirect("/listings");

    }

    // Temporary geocoding will be handled
    // by the frontend map.js file.

    res.render("listings/show.ejs", {

        listing

    });

};


// ==========================================
// CREATE LISTING CONTROLLER
// ==========================================

module.exports.createListing = async (req, res) => {

    // Ensure an image has been selected
    if (!req.file) {

        throw new ExpressError(
            400,
            "Please upload a listing image!"
        );

    }

    const {
        title,
        description,
        price,
        location,
        country
    } = req.body.listing;


    // ======================================
    // UPLOAD IMAGE TO CLOUDINARY
    // ======================================

    const uploadedImage = await uploadImage(
        req.file.buffer
    );

    try {

        // Create listing with Cloudinary image.
        // Temporary Mapbox coordinates are not
        // permanently stored in MongoDB.

        const newListing = new Listing({

            title,

            description,

            price,

            location,

            country,

            image: uploadedImage.secure_url,

            imagePublicId: uploadedImage.public_id,

            owner: req.user._id

        });

        // Save listing in MongoDB
        await newListing.save();

        console.log(
            "Listing created successfully:",
            newListing._id
        );

    } catch (err) {

        // Remove uploaded image if database save fails
        await deleteCloudImage(
            uploadedImage.public_id
        );

        throw err;

    }

    req.flash(
        "success",
        "New Listing Created!"
    );

    res.redirect("/listings");

};


// ==========================================
// EDIT LISTING FORM CONTROLLER
// ==========================================

module.exports.renderEditForm = async (req, res) => {

    let { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {

        req.flash(
            "error",
            "Listing you requested for does not exist!"
        );

        return res.redirect("/listings");

    }

    // Generate optimized original image preview
    const originalImageUrl = optimizeImage(
        listing.image
    );

    // Pass listing and optimized image to edit page
    res.render("listings/edit.ejs", {

        listing,

        originalImageUrl

    });

};


// ==========================================
// UPDATE LISTING CONTROLLER
// ==========================================

module.exports.updateListing = async (req, res) => {

    let { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {

        req.flash(
            "error",
            "Listing does not exist!"
        );

        return res.redirect("/listings");

    }

    const {
        title,
        description,
        price,
        location,
        country
    } = req.body.listing;


    // ======================================
    // CHECK WHETHER LOCATION HAS CHANGED
    // ======================================

    const locationChanged =

        listing.location !== location ||

        listing.country !== country;


    // Remove outdated geometry if the location
    // or country has changed.

    if (locationChanged) {

        listing.set("geometry", undefined);

    }


    // Store previous Cloudinary image ID
    const oldImagePublicId = listing.imagePublicId;

    // Track newly uploaded image
    let uploadedImage = null;


    // ======================================
    // UPDATE LISTING INFORMATION
    // ======================================

    listing.title = title;

    listing.description = description;

    listing.price = price;

    listing.location = location;

    listing.country = country;


    // ======================================
    // REPLACE CLOUDINARY IMAGE
    // ======================================

    // Replace image only when a new file is selected
    if (req.file) {

        uploadedImage = await uploadImage(
            req.file.buffer
        );

        listing.image = uploadedImage.secure_url;

        listing.imagePublicId =
            uploadedImage.public_id;

    }

    try {

        // Save updated listing in MongoDB
        await listing.save();

    } catch (err) {

        // Remove new image if database update fails
        if (uploadedImage) {

            await deleteCloudImage(
                uploadedImage.public_id
            );

        }

        throw err;

    }

    // Delete old image only after successful update
    if (
        uploadedImage &&
        oldImagePublicId &&
        oldImagePublicId !== uploadedImage.public_id
    ) {

        await deleteCloudImage(
            oldImagePublicId
        );

    }

    console.log(
        "Listing updated:",
        listing._id
    );

    req.flash(
        "success",
        "Listing Updated!"
    );

    res.redirect(`/listings/${id}`);

};


// ==========================================
// DELETE LISTING CONTROLLER
// ==========================================

module.exports.destroyListing = async (req, res) => {

    let { id } = req.params;

    const deletedListing =
        await Listing.findByIdAndDelete(id);

    if (!deletedListing) {

        req.flash(
            "error",
            "Listing does not exist!"
        );

        return res.redirect("/listings");

    }

    // Delete associated Cloudinary image
    if (deletedListing.imagePublicId) {

        await deleteCloudImage(
            deletedListing.imagePublicId
        );

    }

    console.log(
        "Listing deleted:",
        deletedListing._id
    );

    req.flash(
        "success",
        "Listing Deleted!"
    );

    res.redirect("/listings");

};
