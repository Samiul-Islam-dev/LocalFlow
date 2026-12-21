# LocalFlow

A simple, clean workspace I built to manage daily tasks and track personal expenses in one place without switching between multiple apps.
Live App : 
https://local-flow-ebon.vercel.app

## What It Does
- **Kanban Task Board:** Organize tasks across *To Do*, *In Progress*, and *Done* columns using native HTML5 drag-and-drop.
- **Expense Ledger:** Log daily income and expenses with category filters, search, and automatic balance summaries.
- **Responsive UI:** Built with React and Tailwind CSS, supporting both light and dark modes.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas (Mongoose)

## Running Locally

1. **Clone the repo**
   ```bash
  git clone    https://github.com/Samiul-Islam-dev/LocalFlow.git
   cd LocalFlow
   ```

2. **Start the backend**
   ```bash
   cd server
   npm install
   # Create a .env file with MONGO_URI=your_mongodb_connection_string
   npm run dev
   ```

3. **Start the frontend**
   ```bash
   cd client
   npm install
   npm run dev
   ```
