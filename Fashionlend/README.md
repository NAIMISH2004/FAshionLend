# Fashion Lend - Premium Fashion Rental Platform

A modern React.js application for fashion rental services with MongoDB Atlas integration.

## 🚀 Features

- **User Authentication**: Register, login, and profile management
- **Product Catalog**: Browse products by category with advanced filtering
- **Shopping Cart**: Add, update, and manage rental items
- **Order Management**: Complete checkout process with order tracking
- **Responsive Design**: Mobile-first approach with Bootstrap
- **Real-time Search**: Search products by name, brand, or description
- **Product Reviews**: User ratings and reviews system
- **Admin Panel**: Product and order management (coming soon)

## 🛠️ Tech Stack

### Frontend
- **React.js 18** - Modern UI library
- **React Router** - Client-side routing
- **Context API** - State management
- **Axios** - HTTP client
- **Bootstrap 5** - CSS framework
- **React Icons** - Icon library
- **React Toastify** - Notifications

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB Atlas** - Cloud database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File uploads

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB Atlas account

## 🔧 Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd fashion-lend
```

### 2. Install dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 3. Environment Setup

Create a `.env` file in the root directory:
```env
MONGODB_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/fashion-lend?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### 4. MongoDB Atlas Setup

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get your connection string
4. Replace the MONGODB_URI in your .env file

### 5. Run the application

```bash
# Development mode (runs both frontend and backend)
npm run dev

# Or run separately:
# Backend only
npm run server

# Frontend only
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📁 Project Structure

```
fashion-lend/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   └── utils/          # Utility functions
│   └── package.json
├── models/                 # MongoDB models
├── routes/                 # API routes
├── server.js              # Express server
├── package.json
└── README.md
```

## 🗄️ Database Schema

### Users
- Authentication details
- Profile information
- Address details

### Products
- Product information
- Images and pricing
- Size and color options
- Reviews and ratings

### Orders
- Order details
- Rental dates
- Payment information
- Shipping details

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `GET /api/products/categories` - Get categories
- `GET /api/products/featured` - Get featured products
- `POST /api/products/:id/reviews` - Add review

### Cart
- `GET /api/cart` - Get cart items
- `POST /api/cart/add` - Add to cart
- `PUT /api/cart/update/:id` - Update cart item
- `DELETE /api/cart/remove/:id` - Remove from cart

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details

## 🎨 Features Overview

### Home Page
- Hero carousel with promotional content
- Traditional threads showcase
- Category cards
- Featured products
- Service highlights

### Product Pages
- Product grid with filtering
- Category-specific pages
- Search functionality
- Sort and filter options

### Product Details
- Image gallery
- Product information
- Size and color selection
- Rental duration options
- Reviews and ratings
- Add to cart functionality

### Shopping Cart
- Cart item management
- Quantity updates
- Rental duration changes
- Price calculations
- Checkout process

### User Profile
- Personal information
- Order history
- Address management
- Profile updates

## 🚀 Deployment

### Heroku Deployment
1. Create a Heroku account
2. Install Heroku CLI
3. Create a new Heroku app
4. Set environment variables
5. Deploy using Git

```bash
heroku create your-app-name
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_jwt_secret
git push heroku main
```

### Vercel Deployment (Frontend)
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `client/build`
4. Deploy

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 📞 Support

For support and questions:
- Email: support@fashionlend.com
- GitHub Issues: [Create an issue](https://github.com/your-repo/issues)

## 🔄 Migration from Static HTML

This React application replaces the original static HTML pages with:

- **Single Page Application (SPA)**: No page reloads
- **State Management**: Centralized data management
- **API Integration**: RESTful API with MongoDB
- **Modern UI**: Responsive design with Bootstrap 5
- **Authentication**: JWT-based user authentication
- **Real-time Updates**: Dynamic content updates

## 🎯 Future Enhancements

- [ ] Admin dashboard
- [ ] Payment gateway integration
- [ ] Email notifications
- [ ] Push notifications
- [ ] Advanced analytics
- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] AI-powered recommendations 