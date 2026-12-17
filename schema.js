
const Joi = require("joi");


// ==========================================
// LISTING VALIDATION SCHEMA
// ==========================================

module.exports.listingSchema = Joi.object({

    listing: Joi.object({

        // Listing title
        title: Joi.string()
            .trim()
            .required(),

        // Listing description
        description: Joi.string()
            .trim()
            .required(),

        // Listing location
        location: Joi.string()
            .trim()
            .required(),

        // Listing country
        country: Joi.string()
            .trim()
            .required(),

        // Listing price
        price: Joi.number()
            .min(0)
            .required(),

        // Optional image URL for compatibility
        // Uploaded files are handled by Multer
        image: Joi.string()
            .allow("", null)
            .optional()

    }).required()

});


// ==========================================
// REVIEW VALIDATION SCHEMA
// ==========================================

module.exports.reviewSchema = Joi.object({

    review: Joi.object({

        // Review rating between 1 and 5
        rating: Joi.number()
            .integer()
            .min(1)
            .max(5)
            .required(),

        // Review comment
        comment: Joi.string()
            .trim()
            .required()

    }).required()

});
