const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const passportLocalMongooseModule = require(
    "passport-local-mongoose"
);

const passportLocalMongoose =
    passportLocalMongooseModule.default ||
    passportLocalMongooseModule;


// ==========================================
// USER SCHEMA
// ==========================================

const userSchema = new Schema({

    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    }

});


// ==========================================
// PASSPORT LOCAL MONGOOSE PLUGIN
// ==========================================

userSchema.plugin(passportLocalMongoose);


// ==========================================
// EXPORT USER MODEL
// ==========================================

module.exports = mongoose.model("User", userSchema);