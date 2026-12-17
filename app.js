// ==========================================
// ENVIRONMENT VARIABLES
// ==========================================


if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}


// ==========================================
// IMPORT REQUIRED PACKAGES
// ==========================================

const express = require("express");
const app = express();

const mongoose = require("mongoose");
const path = require("path");

const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const session = require("express-session");
const flash = require("connect-flash");

// MongoDB Session Store
const mongoStoreModule = require("connect-mongo");

const MongoStore =
    mongoStoreModule.default ||
    mongoStoreModule.MongoStore ||
    mongoStoreModule;

// Passport Authentication
const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User = require("./models/user.js");

// Error Handling
const ExpressError = require("./utils/ExpressError.js");

// Import Routes
const listings = require("./routes/listing.js");
const reviews = require("./routes/review.js");
const userRouter = require("./routes/user.js");


// ==========================================
// DATABASE CONNECTION
// ==========================================

// Local MongoDB Connection
// const MONGO_URL =
//     "mongodb://127.0.0.1:27017/wanderlust";

// MongoDB Atlas Connection
const dbUrl = process.env.ATLASDB_URL;

// Database Name
const dbName = "wanderlust";

// Session Secret
const sessionSecret = process.env.SESSION_SECRET;

// Validate Environment Variables
if (!dbUrl) {

    throw new Error(
        "ATLASDB_URL is missing from environment variables!"
    );

}

if (!sessionSecret) {

    throw new Error(
        "SESSION_SECRET is missing from environment variables!"
    );

}

// Connect to MongoDB Atlas
async function main() {

    await mongoose.connect(dbUrl, {
        dbName: dbName
    });

}


// ==========================================
// APPLICATION CONFIGURATION
// ==========================================

app.set("view engine", "ejs");

app.set(
    "views",
    path.join(__dirname, "views")
);

app.engine("ejs", ejsMate);

app.use(express.urlencoded({
    extended: true
}));

app.use(express.json());

app.use(methodOverride("_method"));

app.use(express.static(
    path.join(__dirname, "public")
));


// ==========================================
// MONGODB SESSION STORE
// ==========================================

// Store user sessions in MongoDB Atlas
const store = MongoStore.create({

    mongoUrl: dbUrl,

    dbName: dbName,

    collectionName: "sessions",

    // Encrypt stored session information
    crypto: {

        secret: sessionSecret

    },

    // Reduce unnecessary session updates
    touchAfter: 24 * 3600,

    // Session lifetime in seconds
    ttl: 7 * 24 * 60 * 60

});


// ==========================================
// SESSION STORE ERROR HANDLING
// ==========================================

store.on("error", (err) => {

    console.error(
        "ERROR in MONGO SESSION STORE:",
        err
    );

});


// ==========================================
// SESSION CONFIGURATION
// ==========================================

const sessionOptions = {

    // Use MongoDB Atlas instead of MemoryStore
    store: store,

    secret: sessionSecret,

    resave: false,

    saveUninitialized: false,

    cookie: {

        // Session expires after seven days
        maxAge: 7 * 24 * 60 * 60 * 1000,

        httpOnly: true,

        sameSite: "lax"

    }

};


// ==========================================
// SESSION AND FLASH MIDDLEWARE
// ==========================================

app.use(session(sessionOptions));

app.use(flash());


// ==========================================
// PASSPORT AUTHENTICATION CONFIGURATION
// ==========================================

// Configure local authentication strategy
passport.use(
    new LocalStrategy(User.authenticate())
);

// Store user identifier in the session
passport.serializeUser(
    User.serializeUser()
);

// Retrieve authenticated user from the database
passport.deserializeUser(
    User.deserializeUser()
);

// Initialize Passport
app.use(passport.initialize());

// Maintain authenticated user sessions
app.use(passport.session());


// ==========================================
// GLOBAL TEMPLATE VARIABLES
// ==========================================

app.use((req, res, next) => {

    // Success flash messages
    res.locals.success = req.flash("success");

    // Error flash messages
    res.locals.error = req.flash("error");

    // Currently authenticated user
    res.locals.currUser = req.user || null;

    next();

});


// ==========================================
// ROOT ROUTE
// ==========================================

app.get("/", (req, res) => {

    res.redirect("/listings");

});


// ==========================================
// LISTING ROUTES
// ==========================================

app.use("/listings", listings);


// ==========================================
// REVIEW ROUTES
// ==========================================

app.use("/listings/:id/reviews", reviews);


// ==========================================
// USER AUTHENTICATION ROUTES
// ==========================================

// Handles signup and login routes
app.use("/", userRouter);


// ==========================================
// PAGE NOT FOUND MIDDLEWARE
// ==========================================

app.use((req, res, next) => {

    next(new ExpressError(
        404,
        "Page Not Found!"
    ));

});


// ==========================================
// ERROR HANDLING MIDDLEWARE
// ==========================================

app.use((err, req, res, next) => {

    // Forward errors if response headers are sent
    if (res.headersSent) {

        return next(err);

    }

    let {
        statusCode = 500,
        message = "Something went wrong!"
    } = err;

    // Handle MongoDB validation and casting errors
    if (
        err.name === "CastError" ||
        err.name === "ValidationError"
    ) {

        statusCode = 400;

    }

    // Handle Multer file upload errors
    if (err.name === "MulterError") {

        statusCode = 400;

        if (err.code === "LIMIT_FILE_SIZE") {

            message = "Image size must not exceed 5 MB!";

        } else if (err.code === "LIMIT_UNEXPECTED_FILE") {

            message = "Unexpected image upload field!";

        } else {

            message = "Image upload failed. Please try again!";

        }

    }

    // Ensure template variables are available
    res.locals.success = res.locals.success || [];
    res.locals.error = res.locals.error || [];
    res.locals.currUser = req.user || null;

    res.status(statusCode).render(
        "error.ejs",
        { message }
    );

});


// ==========================================
// CONNECT DATABASE AND START SERVER
// ==========================================

const PORT = process.env.PORT || 8080;

main()
    .then(() => {

        console.log("Connected to MongoDB Atlas");

        console.log(
            `Database: ${mongoose.connection.name}`
        );

        app.listen(PORT, () => {

            console.log(
                `Server is listening on port ${PORT}`
            );

            console.log(
                `Wanderlust: http://localhost:${PORT}`
            );

        });

    })
    .catch((err) => {

        console.error(
            "Database connection failed:",
            err
        );

        process.exit(1);

    });