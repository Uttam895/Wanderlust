
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const Review = require("./review.js");


// ==========================================
// DEFAULT LISTING IMAGE
// ==========================================

const DEFAULT_IMAGE =
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee";


// ==========================================
// LISTING SCHEMA
// ==========================================

const listingSchema = new Schema({

    title: {
        type: String,
        required: true
    },

    description: String,


    // ======================================
    // LISTING IMAGE URL
    // ======================================

    image: {

        type: String,

        default: DEFAULT_IMAGE,

        set: (v) => {

            // Handle older image object format
            if (v && typeof v === "object") {
                v = v.url;
            }

            // Use default image if URL is missing
            if (typeof v !== "string" || v.trim() === "") {
                return DEFAULT_IMAGE;
            }

            return v.trim();

        }

    },


    // ======================================
    // CLOUDINARY IMAGE PUBLIC ID
    // ======================================

    imagePublicId: {

        type: String,

        default: null,

        trim: true

    },


    price: Number,

    location: String,

    country: String,


    // ======================================
    // MAPBOX GEOJSON GEOMETRY
    // Store geographical coordinates
    // ======================================

    geometry: {

        type: {

            type: String,

            enum: ["Point"]

        },

        coordinates: {

            type: [Number],

            default: undefined,

            validate: {

                validator: function (coordinates) {

                    return (

                        Array.isArray(coordinates) &&

                        coordinates.length === 2 &&

                        coordinates.every(Number.isFinite) &&

                        coordinates[0] >= -180 &&

                        coordinates[0] <= 180 &&

                        coordinates[1] >= -90 &&

                        coordinates[1] <= 90

                    );

                },

                message: "Invalid geographical coordinates."

            }

        }

    },


    // ======================================
    // REVIEW REFERENCES
    // ======================================

    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review"
        }
    ],


    // ======================================
    // LISTING OWNER REFERENCE
    // ======================================

    owner: {
        type: Schema.Types.ObjectId,
        ref: "User"
    }

});


// ==========================================
// MONGOOSE POST MIDDLEWARE
// Delete associated reviews after deleting
// a listing
// ==========================================

listingSchema.post(
    "findOneAndDelete",
    async function (listing) {

        if (
            listing &&
            listing.reviews &&
            listing.reviews.length > 0
        ) {

            const result = await Review.deleteMany({

                _id: {
                    $in: listing.reviews
                }

            });

            console.log(
                `${result.deletedCount} associated reviews deleted successfully!`
            );

        }

    }
);


// ==========================================
// CREATE AND EXPORT MODEL
// ==========================================

const Listing = mongoose.model(
    "Listing",
    listingSchema
);

module.exports = Listing;
