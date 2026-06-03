# Premium HRMS Administration Portal

A premium, interactive Human Resource Management System (HRMS) built using a **Node.js/Express** backend, a **React/Vite** frontend, and **Vanilla CSS** detailing high-fidelity glassmorphism themes, SVG graph dashboards, and dynamic responsive forms.

---

## 🌟 Key Features

1. **Dual-Persistence Engine:** Out-of-the-box support for MySQL. If a MySQL instance is unavailable, the application seamlessly engages an **offline local JSON database** (`backend/data/db_fallback.json`) loaded with rich seed data.
2. **Sleek CSS Variables styling:** Premium responsive layout supporting dark-mode defaults and togglable light-mode aesthetics.
3. **Role-Based Guards:** Restricts layout items and edit rights dynamically on both front and back ends depending on access permissions (`admin`, `hr`, `manager`, `employee`).
4. **SVG Visualizations:** Custom SVG graphs charting department headcounts and budget payroll allocations without heavy bundle graphics packages.
5. **Print Layouts:** Custom printable media stylesheet formatting analytics summaries into formal corporate sheets when typing `Ctrl+P` or clicking "Print".

---

## 🚀 Getting Started

### 1. Install Dependencies

You will need to install npm packages for both backend and frontend directories:

```bash
# In one terminal tab, install and start backend:
cd backend
npm install
npm run dev

# In another terminal tab, install and start frontend:
cd ../frontend
npm install
npm run dev
```

### 2. Default Seed Credentials

Use these logins to explore various administrative clearance levels in the system:

| Username | Password | Role / Access Level |
| :--- | :--- | :--- |
| `admin` | `admin123` | **Administrator** (Full reads/writes, manages accounts) |
| `hr_user` | `hr123456` | **HR Specialist** (Full reads/writes, no account administration) |

---

## ⚙️ Connecting your own MySQL Database

If you have a MySQL server running locally, you can direct the backend to use it:

1. Create a database called `hrms_db`.
2. Execute the schema queries in `backend/sql/hrms.sql` to build tables and insert seed data.
3. Add a `.env` file in the `backend/` directory specifying your server parameters:

```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=hrms_db
JWT_SECRET=secretkey123
PORT=5000
```

4. Restart the backend service. It will print `[Database] Connected successfully to MySQL...` in the console.
