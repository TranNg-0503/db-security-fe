# Employee Management System

A React-based Employee Management System with role-based access control (RBAC) demonstrating database security concepts.

## 🎯 Project Overview

This application demonstrates an employee management system with comprehensive authorization and authentication features based on company policies.

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

## 👥 Demo Accounts

All demo accounts use the password: `password123`

| Role | Email | Permissions |
|------|-------|-------------|
| HR Manager | alice.johnson@company.com | Full access to ALL employees, can create/edit/delete, monitor audit logs |
| HR Employee | bob.smith@company.com | Can edit non-HR employees, view-only for HR dept |
| Accounting Manager | david.brown@company.com | View all + salary/tax info for payroll |
| Accounting Employee | eva.martinez@company.com | View all + salary/tax info for payroll |
| Engineering Manager | grace.kim@company.com | View Engineering dept with salary info |
| Engineering Employee | henry.wilson@company.com | View Engineering dept without salary |

## 🔐 Authorization Rules

### 1. Regular Department Employees
- ✅ Can VIEW employees in same department (excluding salary)
- ❌ Cannot EDIT any information (including their own)

### 2. Department Managers
- ✅ Can VIEW ALL info of employees in their department (including salary)
- ❌ Cannot EDIT any data

### 3. HR Department

**HR Employees:**
- ✅ Can VIEW and EDIT all employees EXCEPT those in HR department
- ⚠️ For HR department employees, they follow rule #1 (view only, no salary)

**HR Manager:**
- ✅ Can VIEW and EDIT ALL employees (including HR department)
- ✅ Can monitor editing of HR department employees (audit logs)
- ✅ Can CREATE and DELETE employees

### 4. Accounting Department
- ✅ Follow rule #1 for general viewing
- ✅ ADDITIONALLY can view: employee ID, salary, and tax ID of ALL employees (for payroll)
- ❌ Cannot EDIT any data

## 📁 Project Structure

```
src/
├── api/
│   └── mockApi.ts          # Mock API with authorization checks
├── components/
│   ├── EmployeeForm.tsx    # Form for create/edit with permission checks
│   ├── EmployeeTable.tsx   # Table with action buttons per permissions
│   ├── Header.tsx          # Navigation header
│   ├── Modal.tsx           # Modal components
│   └── ProtectedRoute.tsx  # Route authentication guard
├── context/
│   ├── AuthContext.tsx     # Authentication state management
│   └── ThemeContext.tsx    # Light/dark theme management
├── data/
│   └── mockData.ts         # Sample employee and department data
├── pages/
│   ├── EmployeePage.tsx    # Employee detail page
│   ├── HomePage.tsx        # Main dashboard with employee list
│   ├── LoginPage.tsx       # Authentication page
│   └── ProfilePage.tsx     # Current user profile page
├── types/
│   └── index.ts            # TypeScript interfaces
├── utils/
│   └── permissions.ts      # Authorization logic
├── App.tsx                 # Main app with routing
├── main.tsx               # Entry point
└── index.css              # Global styles with theming
```

## 🔑 Key Features

### Authentication
- Login with email/password
- Session persistence in localStorage
- Protected routes redirect to login
- Automatic logout functionality

### Authorization
- Role-based permissions (employee, manager)
- Department-based access control
- Field-level visibility (salary, tax ID)
- Action-level permissions (view, edit, delete, create)

### UI/UX
- Light/Dark theme toggle
- Responsive design
- Permission indicators
- Real-time feedback

## 🛠️ Technical Notes

### Mock API
The mock API (`src/api/mockApi.ts`) simulates backend behavior:
- Implements all authorization checks
- Filters data based on user permissions
- Returns permission metadata with responses
- Logs audit events for HR Manager monitoring

**To replace with real API:**
1. Update the functions in `mockApi.ts` to call your backend
2. Ensure your backend implements the same authorization rules
3. The frontend permission checks serve as UI guidance only

### Where Authorization/Authentication Occurs

#### Authentication:
- `LoginPage.tsx` - User credential submission
- `AuthContext.tsx` - Session management
- `ProtectedRoute.tsx` - Route protection
- `mockApi.ts::login()` - Credential validation

#### Authorization:
- `permissions.ts` - Core permission calculation
- `mockApi.ts` - API-level access control
- `HomePage.tsx` - CRUD button visibility
- `EmployeePage.tsx` - Field visibility and edit access
- `EmployeeTable.tsx` - Action button rendering
- `EmployeeForm.tsx` - Field disable states

## 📝 Database Security Concepts Demonstrated

1. **Authentication** - Verifying user identity through login
2. **Authorization** - Controlling access based on roles and departments
3. **RBAC** - Role-Based Access Control implementation
4. **Least Privilege** - Users only have necessary permissions
5. **Data Masking** - Hiding sensitive fields (salary, tax ID)
6. **Audit Logging** - Tracking changes for compliance
7. **Separation of Duties** - Different permissions for different roles

## 📄 License

This project is for educational purposes as part of a database security exercise.
