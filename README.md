# Studio Website

A software company website with a landing page, an e-store backed by Fake Store API and a legal page.

## Features

- Light and dark themes, saved, following the system setting by default
- English and Arabic with LTR/RTL
- Landing page: smart header, one-time scroll animations, project cards
- Store: debounced search, category filter, price sorting, pagination, grid/list views
- Product details dialog and a cart saved in localStorage
- Legal page with accessible, URL-hash tabs

## Technologies

HTML5, CSS3, vanilla JavaScript (ES modules), Fake Store API, localStorage.

## Project structure

    index.html  store.html  legal.html
    css/styles.css
    js/   common.js i18n.js theme-init.js api.js dialogs.js cart.js
          landing.js store.js legal.js
    images/screenshots/

## Installation and running

run Live Server
http://127.0.0.1:5500/

## API

- GET https://fakestoreapi.com/products
- GET https://fakestoreapi.com/products/categories

Both are requested once per store load. The cart is stored locally, not in the API.
Product data is in English only.

## Screenshots

![Landing page, desktop](images/screenshots/landing-desktop.png)
![Landing page, mobile](images/screenshots/landing-mobile.png)
![Dark theme](images/screenshots/dark-theme.png)
![Arabic RTL](images/screenshots/arabic-rtl.png)
![Privacy tab](images/screenshots/legal-privacy.png)
![Terms tab](images/screenshots/legal-terms.png)
