# Accommodation in Boac, Marinduque

Website version of the "Accommodation" presentation by Kyle Ivan Mendeja, James Ivan Menorca and Rovil Gave Pareno (10 - Uranium ICT\FCS).
Built on the same structure as the Discover Marinduque project: an Express server serving a static `public/` folder.

## Run it

    npm install
    npm start

Then open http://localhost:3000 (the server listens on all interfaces, port 3000, or `PORT` if set).

`public/index.html` also works when opened directly in a browser, with no server.

## Edit the content

All 31 stays live in `data/hotels.json` (name, text, rating, price, photos).
After editing, regenerate the page:

    npm run build

Photos are in `public/images/`. They were extracted from the PDF at their original size, so the smaller ones look soft when enlarged.

## Files

    server.js            Express server (+ /api/health, /api/hotels)
    build.js             Generates public/index.html from data/hotels.json
    data/hotels.json     Every stay, with text and photo paths
    public/index.html    The page
    public/style.css     Styles (light and dark)
    public/script.js     Menu, sortable table, photo viewer
    public/images/       Cover + 34 hotel photos
