# Warehouse Management System - Proof of Concept (POC)

This is a frontend-only React application (built with Vite and Tailwind CSS) designed to demonstrate the UI, UX, and core operational workflows of a mobile warehouse management system. It uses a minimalist, brutalist aesthetic optimized for mobile devices.

## ⚠️ Important: How Data and "Real-Time" Sync Works in this POC

Because this is a Proof of Concept without a live backend database (Node.js/PostgreSQL), all data is stored entirely in your browser's memory using **`localStorage`**. 

**What this means for testing:**
1. **Device Isolation:** If you open this app on your laptop and then on your smartphone, **they will not sync**. They are separate isolated environments.
2. **How to test Real-Time Sync:** To experience the sub-2-second real-time synchronization, open the application in **two separate tabs on the exact same browser/device**. 
   - *Example:* Log into Tab A as an `admin` and Tab B as a `viewer`. If you dispatch items in Tab A, you will see the inventory instantly drop in Tab B.

## 🔐 Roles and Authentication

The system uses Role-Based Access Control (RBAC). Use the following mock credentials to log in and test different access levels:

*   **Superadmin**
    *   Username: `superadmin`
    *   Password: `password`
    *   *Permissions: Full access. Can Receive, Dispatch, and has the exclusive ability to EDIT past transactions in the Audit Log.*
*   **Admin**
    *   Username: `admin`
    *   Password: `password`
    *   *Permissions: Can Receive and Dispatch items. Can view the Audit Log but cannot edit past entries.*
*   **Viewer**
    *   Username: `viewer`
    *   Password: `password`
    *   *Permissions: Read-only access to the Live Inventory.*

## 📱 Core Workflows to Test

1. **Live Inventory:** View items, statuses (Available/Reserved), and quantities. Items with 0 stock are pushed to the bottom and crossed out.
2. **Batch Transactions (Actions Tab):** Admins can click "New Incoming" or "New Dispatch". You can add multiple different items to a single transaction cart. Note that dispatching validates against available stock.
3. **Mandatory Photo Proof:** When submitting a transaction, you must attach a photo. (Note: In this POC, your camera will open natively on mobile, but the image bytes are discarded and replaced with a placeholder string to prevent crashing the browser's 5MB `localStorage` limit).
4. **Audit Logs:** Every transaction creates an immutable log. 
5. **Superadmin Edits:** Log in as `superadmin`, go to the Audit tab, and click `Edit` on a past transaction to change quantities. This will auto-adjust live stock and append a permanent "EDIT" log.

## 🚀 Running Locally

1. Ensure you have Node.js installed.
2. Navigate to the project directory:
   ```bash
   cd warehouse-poc
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## 🌐 Deploying to Vercel

This POC is fully ready to be deployed to Vercel as a static site.
1. Push the code to a GitHub repository.
2. Import the repository into Vercel.
3. Vercel will automatically detect it as a Vite project and deploy it.
