const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
    .then(() => {
        console.log("connected to DB");
        return initDB();
    })
    .catch((err) => {
        console.log(err);
    })
    .finally(async () => {
        await mongoose.connection.close();
    });

async function main() {
    await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    // Validate sample data before deleting existing listings
    for (const data of initData.data) {
        await new Listing(data).validate();
    }

    await Listing.deleteMany({});
    await Listing.insertMany(initData.data);

    console.log("data was initialized");
};