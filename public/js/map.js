
// ==========================================
// MAPBOX DYNAMIC MAP CONFIGURATION
// ==========================================

(async () => {

    const mapContainer =
        document.getElementById("map");

    const mapStatus =
        document.getElementById("map-status");

    // Stop if the map container does not exist
    if (!mapContainer) {

        return;

    }


    // ======================================
    // GET LISTING INFORMATION
    // ======================================

    const mapToken = mapContainer.dataset.token;

    const listingTitle = mapContainer.dataset.title;

    const listingLocation = mapContainer.dataset.location;

    const listingCountry = mapContainer.dataset.country;


    // ======================================
    // MAP STATUS HELPER
    // ======================================

    const updateStatus = (message, isError = false) => {

        if (!mapStatus) {

            return;

        }

        mapStatus.textContent = message;

        mapStatus.classList.toggle(
            "text-danger",
            isError
        );

        mapStatus.classList.toggle(
            "text-muted",
            !isError
        );

    };


    // ======================================
    // MAP ERROR DISPLAY HELPER
    // ======================================

    const showMapError = (message) => {

        mapContainer.classList.add(

            "d-flex",

            "align-items-center",

            "justify-content-center",

            "bg-light",

            "text-muted",

            "text-center",

            "p-3"

        );

        mapContainer.textContent = message;

        updateStatus(message, true);

    };


    // ======================================
    // VALIDATE MAPBOX ACCESS TOKEN
    // ======================================

    if (!mapToken || !mapToken.startsWith("pk.")) {

        showMapError(
            "Map configuration is unavailable."
        );

        return;

    }


    // ======================================
    // CHECK MAPBOX LIBRARY
    // ======================================

    if (typeof mapboxgl === "undefined") {

        showMapError(
            "Unable to load the Mapbox library."
        );

        return;

    }


    // ======================================
    // VALIDATE LISTING LOCATION
    // ======================================

    if (
        !listingLocation?.trim() ||
        !listingCountry?.trim()
    ) {

        showMapError(
            "Location information is unavailable."
        );

        return;

    }


    // ======================================
    // CONFIGURE MAPBOX ACCESS TOKEN
    // ======================================

    mapboxgl.accessToken = mapToken;


    // ======================================
    // TEMPORARY GEOCODING HELPER
    // ======================================

    const getCoordinates = async () => {

        // Combine location and country
        // for better geographical accuracy

        const query =
            `${listingLocation}, ${listingCountry}`;

        const params = new URLSearchParams({

            q: query,

            limit: "1",

            permanent: "false",

            access_token: mapToken

        });

        const url =
            `https://api.mapbox.com/search/geocode/v6/forward?${params}`;


        // ==================================
        // REQUEST TEMPORARY COORDINATES
        // ==================================

        const response = await fetch(url, {

            signal: AbortSignal.timeout(15000),

            cache: "no-store"

        });


        // ==================================
        // HANDLE MAPBOX API ERRORS
        // ==================================

        if (response.status === 429) {

            throw new Error(
                "Map service request limit reached. Please try again later."
            );

        }

        if (
            response.status === 401 ||
            response.status === 403
        ) {

            throw new Error(
                "Mapbox access token or permissions are invalid."
            );

        }

        if (!response.ok) {

            throw new Error(
                `Unable to retrieve location. HTTP ${response.status}`
            );

        }


        // ==================================
        // READ GEOCODING RESPONSE
        // ==================================

        const data = await response.json();

        if (
            !Array.isArray(data.features) ||
            data.features.length === 0
        ) {

            throw new Error(
                "No geographical location was found for this listing."
            );

        }


        // ==================================
        // EXTRACT GEOGRAPHICAL COORDINATES
        // ==================================

        const coordinates =
            data.features[0].geometry?.coordinates;


        // ==================================
        // VALIDATE GEOGRAPHICAL COORDINATES
        // ==================================

        const hasValidCoordinates =

            Array.isArray(coordinates) &&

            coordinates.length === 2 &&

            coordinates.every(Number.isFinite) &&

            coordinates[0] >= -180 &&

            coordinates[0] <= 180 &&

            coordinates[1] >= -90 &&

            coordinates[1] <= 90;

        if (!hasValidCoordinates) {

            throw new Error(
                "Invalid geographical coordinates received."
            );

        }

        // Coordinates are used temporarily.
        // They are not stored in MongoDB.

        return coordinates;

    };


    // ======================================
    // FETCH LOCATION AND INITIALIZE MAP
    // ======================================

    let map = null;

    try {

        updateStatus(
            "Loading listing location..."
        );


        // ==================================
        // GET TEMPORARY COORDINATES
        // ==================================

        const coordinates =
            await getCoordinates();


        // ==================================
        // INITIALIZE DYNAMIC MAP
        // ==================================

        map = new mapboxgl.Map({

            container: "map",

            style: "mapbox://styles/mapbox/streets-v12",

            center: coordinates,

            zoom: 11

        });


        // ==================================
        // MAP NAVIGATION CONTROLS
        // ==================================

        map.addControl(

            new mapboxgl.NavigationControl(),

            "top-right"

        );


        // Prevent accidental zoom while scrolling

        map.scrollZoom.disable();


        // ==================================
        // FULLSCREEN CONTROL
        // ==================================

        map.addControl(

            new mapboxgl.FullscreenControl(),

            "top-right"

        );


        // ==================================
        // CREATE LOCATION POPUP
        // ==================================

        const popupContent =
            document.createElement("div");

        const popupTitle =
            document.createElement("h6");

        popupTitle.textContent =
            listingTitle || "Listing Location";

        popupTitle.style.fontWeight = "700";


        // Listing location and country

        const popupLocation =
            document.createElement("p");

        popupLocation.textContent =
            `${listingLocation}, ${listingCountry}`;

        popupLocation.style.marginBottom = "5px";


        // Approximate location information

        const popupDescription =
            document.createElement("small");

        popupDescription.textContent =
            "Approximate listing location";

        popupDescription.style.color = "#666666";


        // Add information to popup container

        popupContent.append(

            popupTitle,

            popupLocation,

            popupDescription

        );


        // ==================================
        // MAPBOX POPUP CONFIGURATION
        // ==================================

        const popup = new mapboxgl.Popup({

            offset: 25,

            closeButton: true,

            closeOnClick: true,

            maxWidth: "250px"

        }).setDOMContent(popupContent);


        // ==================================
        // ADD LISTING LOCATION MARKER
        // ==================================

        const marker = new mapboxgl.Marker({

            color: "#fe424d"

        })

            .setLngLat(coordinates)

            .setPopup(popup)

            .addTo(map);


        // ==================================
        // MAP LOADING SUCCESS
        // ==================================

        map.on("load", function () {

            updateStatus(

                "The map displays the approximate location of this listing."

            );

        });


        // ==================================
        // MAP ERROR HANDLING
        // ==================================

        map.on("error", function (event) {

            console.error(

                "Mapbox map error:",

                event.error?.message || "Unknown error"

            );

            updateStatus(

                "Some map resources could not be loaded.",

                true

            );

        });


    } catch (err) {

        console.error(

            "Unable to initialize listing map:",

            err.message

        );

        // Clean up partially initialized map

        if (map) {

            map.remove();

        }

        if (
            err.name === "TimeoutError" ||
            err.name === "AbortError"
        ) {

            showMapError(

                "Map request timed out. Please refresh the page."

            );

        } else {

            showMapError(

                err.message || "Unable to display listing location."

            );

        }

    }

})();
