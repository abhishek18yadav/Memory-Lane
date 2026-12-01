# MemoryLane

MemoryLane is a private, subscription-based daily diary for writing or dictating personal memories.

## Features

- Email/password authentication with JWT and secure HTTP-only cookies
- Razorpay subscription payments with signature verification
- One diary entry per calendar date
- Automatic and manual saving
- Calendar navigation and marked dates
- Browser-based voice-to-text using the Web Speech API
- Responsive, paper-inspired interface
- Development database using MongoDB Memory Server when no database is configured

## Tech Stack

### Frontend

- React 19
- Vite
- React Router
- SWR
- Axios
- Tailwind CSS
- Lucide React
- Razorpay Checkout

### Backend

- Node.js
- Express
- MongoDB and Mongoose
- JWT
- bcryptjs
- Razorpay SDK
- MongoDB Memory Server for local development

## Project Structure

```text
frontend/
  src/
    components/
    context/
    pages/
    services/
    utils/
backend/
  config/
  controllers/
  middleware/
  models/
  routes/
  utils/
app/          # Separate Next.js scaffold
components/   # Shared Next.js UI components

Environment Configuration
Create backend/.env:

    PORT=5000
    NODE_ENV=development
    CLIENT_URL=http://localhost:5173

    JWT_SECRET=replace-with-a-long-random-secret

    MONGODB_URI=mongodb://127.0.0.1:27017/memorylane

    RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
    RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxx

    ## Live Demo

- **Frontend (Netlify):** [https://mydizidiary.netlify.app/signin)
- **Backend API (Render):** [ https://memory-lane-tuat.onrender.com)

> **Note:** The backend is hosted on Render's free tier, so the first request may take 30–50 seconds to wake up the server.
