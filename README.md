
# 🌍 Wanderlust – Travel & Accommodation Platform

Wanderlust is a full-stack web application inspired by Airbnb that allows users to discover, create, manage, and review accommodation listings across different locations.

The application integrates cloud-based database management, image storage, interactive maps, secure authentication, and responsive web design.

## 🚀 Live Demo

**Live Application:**  
https://wanderlust-1-d853.onrender.com

**GitHub Repository:**  
https://github.com/Uttam895/Wanderlust

> The application is hosted on Render's free instance. The first request may take longer when the service is inactive.

## ✨ Key Features

### User Authentication and Authorization
- User registration, login, and logout
- Passport.js authentication
- Password hashing and salting
- Persistent sessions using MongoDB
- Ownership-based access control
- Protected routes and operations

### Accommodation Management
- Browse accommodation listings
- View detailed property information
- Create new accommodation listings
- Edit existing listings
- Delete owned listings
- Display pricing, descriptions, and locations

### Image Management
- Cloudinary cloud image storage
- Image uploading using Multer
- Image format and size validation
- Image optimization
- Cloud image replacement and deletion

### Interactive Maps
- Mapbox integration
- Location-based geocoding
- GeoJSON coordinate storage
- Interactive maps and location markers
- Approximate property location visualization

### Reviews and Ratings
- Submit accommodation reviews
- Interactive five-star rating system
- Display reviewer information
- Review ownership verification
- Delete authorized reviews

### User Interface
- Responsive Bootstrap layout
- EJS templating
- Flash success and error notifications
- Client-side and server-side validation
- Custom error pages

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript, Bootstrap, EJS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | Passport.js |
| Session Management | Express Session, Connect Mongo |
| Image Storage | Cloudinary |
| File Upload | Multer |
| Maps and Geocoding | Mapbox |
| Data Validation | Joi |
| Version Control | Git, GitHub |
| Deployment | Render |
| Architecture | MVC |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User Browser] --> B[Express.js Server]
    B --> C[Routes and Middleware]
    C --> D[Controllers]
    D --> E[Mongoose Models]
    E --> F[(MongoDB Atlas)]
    D --> G[Cloudinary]
    D --> H[Mapbox Geocoding API]
    D --> I[EJS Views]
    I --> A
    C --> J[Passport Authentication]
    J --> K[MongoDB Session Store]
    K --> F
```

## 📂 Project Structure

```text
MajorProject/
│
├── controllers/
│   ├── listings.js
│   ├── reviews.js
│   └── users.js
│
├── models/
│   ├── listing.js
│   ├── review.js
│   └── user.js
│
├── routes/
│   ├── listing.js
│   ├── review.js
│   └── user.js
│
├── views/
│   ├── includes/
│   ├── layouts/
│   ├── listings/
│   └── users/
│
├── public/
│   ├── css/
│   └── js/
│
├── utils/
├── init/
├── app.js
├── cloudConfig.js
├── middleware.js
├── schema.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## ⚙️ Local Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Uttam895/Wanderlust.git
cd Wanderlust
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Create a `.env` file in the project's root directory.

```env
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret

MAP_TOKEN=your_mapbox_access_token

ATLASDB_URL=your_mongodb_connection_string

SESSION_SECRET=your_secure_session_secret

PORT=8080
```

Use the session secret variable expected by `app.js`.

Never commit the `.env` file or actual credentials to GitHub.

### 4. Start the application

```bash
npm start
```

Alternatively:

```bash
node app.js
```

### 5. Open the application

```text
http://localhost:8080
```

## 🔗 Application Routes

| Method | Route | Description |
|---|---|---|
| GET | / | Redirect to listings |
| GET | /listings | Display all listings |
| GET | /listings/new | Create listing form |
| POST | /listings | Create a listing |
| GET | /listings/:id | View listing details |
| GET | /listings/:id/edit | Edit listing form |
| PUT | /listings/:id | Update a listing |
| DELETE | /listings/:id | Delete a listing |
| POST | /listings/:id/reviews | Create a review |
| DELETE | /listings/:id/reviews/:reviewId | Delete a review |
| GET | /signup | Registration page |
| POST | /signup | Register a user |
| GET | /login | Login page |
| POST | /login | Authenticate a user |
| GET | /logout | Log out a user |

## 🔐 Security Features

- Password hashing and salting
- Session-based authentication
- HTTP-only session cookies
- Environment variable management
- Server-side input validation
- Listing ownership verification
- Review ownership verification
- File upload restrictions
- Centralized error handling

## ☁️ Cloud Deployment

The application uses the following cloud services:

- **Render:** Web application hosting
- **MongoDB Atlas:** Cloud database and session storage
- **Cloudinary:** Image storage and delivery
- **Mapbox:** Maps and geocoding services

## 📚 Learning Outcomes

Through this project, I gained practical experience in:

- Full-stack web application development
- MVC software architecture
- RESTful routing
- Database design and management
- Authentication and authorization
- Third-party API integration
- Cloud storage and deployment
- Git and GitHub version control
- Debugging and error handling
- Environment variable management

## 🔮 Future Enhancements

- Advanced search and filtering
- Accommodation category filters
- Booking and reservation system
- Secure payment integration
- Wishlist and favourites
- User profile management
- Multiple image uploads
- Email verification and password recovery
- Administrative dashboard
- Automated testing and CI/CD

## 👨‍💻 Developer

**Uttam Magar**

Computer Science | Full-Stack Development

Interested in software engineering, web development,
artificial intelligence, cybersecurity, and cloud computing.

**GitHub:** https://github.com/Uttam895

## 🙏 Acknowledgements

This project was developed as a hands-on learning project
with guidance from the Apna College Sigma full-stack
development course and official technology documentation.

- [Apna College](https://www.apnacollege.in/)
- [Node.js](https://nodejs.org/)
- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/)
- [Mongoose](https://mongoosejs.com/)
- [Cloudinary](https://cloudinary.com/)
- [Mapbox](https://www.mapbox.com/)
- [Bootstrap](https://getbootstrap.com/)
- [Render](https://render.com/)

---

⭐ If you find this project interesting, consider giving
the repository a star!
