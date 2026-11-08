# Social Commerce Backend

Backend REST API for a multi-vendor Social Commerce platform.

## Technologies

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication (planned)
- CORS
- Helmet
- Swagger
- dotenv

## Project Setup

### 1. Clone the Repository

```cmd
git clone https://github.com/winnieonoja/vendor-platform-backend.git
```

### 2. Navigate to the Project

```cmd
cd vendor-platform-backend
```

### 3. Install Dependencies

```cmd
npm ci
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

You can copy the provided example using Command Prompt:

```cmd
copy .env.example .env
```

Configure the following variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Replace the MongoDB placeholder with your valid connection string.

Ensure that your MongoDB Atlas database user and network access are properly configured.

**Never commit the `.env` file or expose database credentials.**

### 5. Start the Development Server

```cmd
npm run dev
```

### 6. Start the Server Normally

```cmd
npm start
```

## API Documentation

Swagger documentation is available at:

http://localhost:5000/api-docs/

## Health Check

**Method:** GET

**Endpoint:**

```text
http://localhost:5000/api/health
```

**Expected Response:**

```json
{
  "success": true,
  "message": "Social Commerce API is running"
}
```

## Development Team

| Developer | Assigned Modules |
|---|---|
| Developer 1 | Auth, User, Vendor |
| Developer 2 | Category, Product, CheckoutLink |
| Developer 3 | SiteSetting, CmsPage, Order |

## GitHub Collaboration Rules

1. Do not push feature code directly to the `main` branch.
2. Create a separate branch for each assigned feature or module.
3. Use meaningful branch names.
4. Write clear commit messages.
5. Test your work before creating a pull request.
6. Create a pull request for review before merging.
7. Do not commit environment variables or sensitive credentials.
8. Follow the agreed project structure and coding conventions.

## Project Status

The backend foundation includes:

- Express server configuration
- MongoDB connection
- Environment variable configuration
- Helmet and CORS middleware
- Swagger documentation
- Shared response utilities
- Centralized error handling
- 404 Not Found handling

Feature development will begin after the backend foundation has been reviewed and merged into `main`.

## Cloudinary Media Management

The Social Commerce backend uses Cloudinary for storing and managing images and videos.

### Supported Media Formats

| Media Type | Supported Formats | Maximum Size |
|---|---|---|
| Images | JPEG, PNG, WebP | 5 MiB |
| Videos | MP4, MOV, WebM | 20 MiB |

### Environment Variables

The following variables must be configured in the local `.env` file:

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Actual credentials must never be committed to GitHub.

### Cloudinary Files

**`config/cloudinary.js`**

Contains the shared Cloudinary SDK configuration.

**`middlewares/upload.middleware.js`**

Contains reusable Multer middleware for receiving images and videos.

**`utils/cloudinary.util.js`**

Contains reusable functions for uploading and deleting media files.

### Uploading Files

Import the upload utility:

```javascript
import { uploadToCloudinary } from "../utils/cloudinary.util.js";
```

Upload an image:

```javascript
const result = await uploadToCloudinary(req.file, "image");
```

Upload a video:

```javascript
const result = await uploadToCloudinary(req.file, "video");
```

The upload function returns:

- `url` — The secure Cloudinary URL.
- `publicId` — The identifier used to manage the uploaded file.
- `resourceType` — The uploaded media type.

These values can be saved in MongoDB according to the relevant model.

### Deleting Files

Import the deletion utility:

```javascript
import { deleteFromCloudinary } from "../utils/cloudinary.util.js";
```

Delete an image:

```javascript
await deleteFromCloudinary(publicId, "image");
```

Delete a video:

```javascript
await deleteFromCloudinary(publicId, "video");
```

### Upload Middleware

For an endpoint accepting one image:

```javascript
uploadImage.single("image")
```

For an endpoint accepting one video:

```javascript
uploadVideo.single("video")
```

The relevant middleware must be imported into the route before use.

All upload and deletion endpoints must implement appropriate authentication and authorization.

### Testing

A local test script is available at:

```text
scripts/test-cloudinary.js
```

Example:

```cmd
node scripts/test-cloudinary.js "C:\path\to\sample.jpg"
```

The script uploads the supplied file to Cloudinary and then attempts to delete it.

Image and video uploads and deletions have been tested successfully using this script.

HTTP upload middleware integration remains to be tested when the corresponding API endpoints are implemented.

### Developer Responsibilities

Developers should reuse the shared Cloudinary configuration and utilities rather than implementing separate Cloudinary connections.

Media operations should follow the project's model requirements and security conventions.