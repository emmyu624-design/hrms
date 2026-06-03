const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', 'data', 'db_fallback.json');
const SQL_SCHEMA_FILE = path.join(__dirname, '..', 'sql', 'hrms.sql');

// Default initial data for the JSON database fallback
const defaultData = {
  departments: [
    { id: 1, name: 'Engineering', description: 'Software development, QA, and IT infrastructure management', created_at: new Date() },
    { id: 2, name: 'Human Resources', description: 'Recruitment, employee onboarding, benefits, and workplace culture', created_at: new Date() },
    { id: 3, name: 'Marketing & Design', description: 'Brand promotion, social media, SEO, and visual identity design', created_at: new Date() },
    { id: 4, name: 'Sales & Finance', description: 'Revenue growth, customer relationships, budgeting, and accountancy', created_at: new Date() }
  ],
  positions: [
    { id: 1, title: 'Senior Software Engineer', department_id: 1, basic_salary: 8500.00, created_at: new Date() },
    { id: 2, title: 'QA Automation Engineer', department_id: 1, basic_salary: 6000.00, created_at: new Date() },
    { id: 3, title: 'HR Specialist', department_id: 2, basic_salary: 5200.00, created_at: new Date() },
    { id: 4, title: 'Marketing Director', department_id: 3, basic_salary: 7500.00, created_at: new Date() },
    { id: 5, title: 'Financial Analyst', department_id: 4, basic_salary: 5800.00, created_at: new Date() },
    { id: 6, title: 'Junior Developer', department_id: 1, basic_salary: 4500.00, created_at: new Date() }
  ],
  employees: [
    { id: 1, first_name: 'John', last_name: 'Doe', email: 'john.doe@company.com', phone: '+1-555-0199', hire_date: '2023-01-15', department_id: 1, position_id: 1, status: 'active', salary: 8800.00, created_at: new Date() },
    { id: 2, first_name: 'Jane', last_name: 'Smith', email: 'jane.smith@company.com', phone: '+1-555-0188', hire_date: '2022-06-10', department_id: 2, position_id: 3, status: 'active', salary: 5400.00, created_at: new Date() },
    { id: 3, first_name: 'Michael', last_name: 'Johnson', email: 'michael.j@company.com', phone: '+1-555-0177', hire_date: '2024-03-01', department_id: 1, position_id: 6, status: 'active', salary: 4500.00, created_at: new Date() },
    { id: 4, first_name: 'Emily', last_name: 'Brown', email: 'emily.brown@company.com', phone: '+1-555-0166', hire_date: '2021-11-20', department_id: 3, position_id: 4, status: 'active', salary: 7800.00, created_at: new Date() },
    { id: 5, first_name: 'Robert', last_name: 'Miller', email: 'robert.miller@company.com', phone: '+1-555-0155', hire_date: '2025-01-10', department_id: 4, position_id: 5, status: 'inactive', salary: 5800.00, created_at: new Date() }
  ],
  users: [
    { id: 1, username: 'admin', password: '$2a$10$6zckuz6151hSXVJ8qfJzwOHaRp0MemxcDGHQwHelUUNjW1XrsORt6', email: 'admin@company.com', role: 'admin', created_at: new Date() },
    { id: 2, username: 'hr_user', password: '$2a$10$dHBhihw3Xz9xOYPPo4ggneULNFAtV5YHfFSQL/RUpCZGOfSc1mkGu', email: 'hr@company.com', role: 'hr', created_at: new Date() }
  ]
};

let pool = null;
let isFallbackMode = false;

// Initialize JSON file database
function initJSONDb() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
  }
}

// Read JSON DB
  const port = process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306;
function readJSON() {
  initJSONDb();
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

// Write JSON DB
function writeJSON(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}
      port,

async function ensureDatabaseExists(host, user, password, database) {
  const connection = await mysql.createConnection({
  host,
  port,
  user,
  password,
  multipleStatements: true
  });

  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\`;`);
  } finally {
    await connection.end();
  }
}

async function initializeDatabaseSchema() {
  if (!fs.existsSync(SQL_SCHEMA_FILE)) {
    throw new Error(`SQL schema file not found: ${SQL_SCHEMA_FILE}`);
  }

  const sql = fs.readFileSync(SQL_SCHEMA_FILE, 'utf-8');
  const conn = await pool.getConnection();
  try {
    await conn.query(sql);
  } finally {
    conn.release();
  }
}

// Attempt to connect to MySQL
async function connectToDatabase() {
  const host = process.env.DB_HOST || 'localhost';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_NAME || 'hrms_db';
  
  const port = process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306;
  // Try to connect with retries before falling back
  const maxAttempts = 3;
  let attempt = 0;
  let lastError = null;

  while (attempt < maxAttempts) {
    attempt += 1;
    try {
      console.log(`[Database] Attempt ${attempt} connecting to ${host}:${port} as ${user} (db=${database})`);
      await ensureDatabaseExists(host, user, password, database);

      pool = mysql.createPool({
        host,
        port,
        user,
        password,
        database,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        multipleStatements: true
      });

      await initializeDatabaseSchema();

      const conn = await pool.getConnection();
      console.log(`\x1b[32m[Database] Connected successfully to MySQL at ${host}:${database}\x1b[0m`);
      conn.release();
      isFallbackMode = false;
      return;
    } catch (error) {
      lastError = error;
      console.warn(`\x1b[33m[Database Warning] Attempt ${attempt} failed: ${error.message}\x1b[0m`);
      // exponential backoff
      const waitMs = 1000 * Math.pow(2, attempt);
      await new Promise(r => setTimeout(r, waitMs));
    }
  }

  // All attempts failed — fall back to JSON and log the final error
  console.error(`\x1b[31m[Database Error] Unable to connect to MySQL after ${maxAttempts} attempts. Error: ${lastError?.message}\x1b[0m`);
  console.warn(`\x1b[33m[Database Warning] Falling back to local JSON database at ${DB_FILE}.\x1b[0m`);
  isFallbackMode = true;
  initJSONDb();
}

// Emulate SQL query against JSON DB
async function runJsonFallbackQuery(sql, params = []) {
  const data = readJSON();
  const normalizedSql = sql.replace(/\s+/g, ' ').trim().toLowerCase();

  // 1. SELECT USERS
  if (normalizedSql.includes('select') && normalizedSql.includes('from users')) {
    if (normalizedSql.includes('where username =')) {
      const u = data.users.find(x => x.username.toLowerCase() === params[0].toLowerCase());
      return [u ? [u] : []];
    }
    if (normalizedSql.includes('where email =')) {
      const u = data.users.find(x => x.email.toLowerCase() === params[0].toLowerCase());
      return [u ? [u] : []];
    }
    if (normalizedSql.includes('where id =')) {
      const u = data.users.find(x => x.id === Number(params[0]));
      return [u ? [u] : []];
    }
    // All users
    return [data.users.map(u => ({ id: u.id, username: u.username, email: u.email, role: u.role, created_at: u.created_at }))];
  }

  // 2. INSERT USER
  if (normalizedSql.includes('insert into users')) {
    const newUser = {
      id: data.users.length > 0 ? Math.max(...data.users.map(x => x.id)) + 1 : 1,
      username: params[0],
      password: params[1],
      email: params[2],
      role: params[3] || 'employee',
      created_at: new Date()
    };
    data.users.push(newUser);
    writeJSON(data);
    return [{ insertId: newUser.id, affectedRows: 1 }];
  }

  // 3. UPDATE USER
  if (normalizedSql.includes('update users')) {
    let index = -1;
    let u = null;

    if (normalizedSql.includes('password =')) {
      // UPDATE users SET username = ?, password = ?, email = ?, role = ? WHERE id = ?
      const idVal = Number(params[4]);
      index = data.users.findIndex(x => x.id === idVal);
      if (index !== -1) {
        u = data.users[index];
        u.username = params[0];
        u.password = params[1];
        u.email = params[2];
        u.role = params[3];
      }
    } else {
      // UPDATE users SET username = ?, email = ?, role = ? WHERE id = ?
      const idVal = Number(params[3]);
      index = data.users.findIndex(x => x.id === idVal);
      if (index !== -1) {
        u = data.users[index];
        u.username = params[0];
        u.email = params[1];
        u.role = params[2];
      }
    }

    if (index !== -1) {
      data.users[index] = u;
      writeJSON(data);
      return [{ affectedRows: 1 }];
    }
    return [{ affectedRows: 0 }];
  }

  // 4. DELETE USER
  if (normalizedSql.includes('delete from users')) {
    const idVal = Number(params[0]);
    const originalLength = data.users.length;
    data.users = data.users.filter(x => x.id !== idVal);
    writeJSON(data);
    return [{ affectedRows: originalLength - data.users.length }];
  }

  // 5. SELECT DEPARTMENTS
  if (normalizedSql.includes('select') && normalizedSql.includes('from departments')) {
    if (normalizedSql.includes('where id =')) {
      const d = data.departments.find(x => x.id === Number(params[0]));
      return [d ? [d] : []];
    }
    return [data.departments];
  }

  // 6. INSERT DEPARTMENT
  if (normalizedSql.includes('insert into departments')) {
    const newDept = {
      id: data.departments.length > 0 ? Math.max(...data.departments.map(x => x.id)) + 1 : 1,
      name: params[0],
      description: params[1],
      created_at: new Date()
    };
    data.departments.push(newDept);
    writeJSON(data);
    return [{ insertId: newDept.id, affectedRows: 1 }];
  }

  // 7. UPDATE DEPARTMENT
  if (normalizedSql.includes('update departments')) {
    const idVal = Number(params[2]);
    const index = data.departments.findIndex(x => x.id === idVal);
    if (index !== -1) {
      data.departments[index].name = params[0];
      data.departments[index].description = params[1];
      writeJSON(data);
      return [{ affectedRows: 1 }];
    }
    return [{ affectedRows: 0 }];
  }

  // 8. DELETE DEPARTMENT
  if (normalizedSql.includes('delete from departments')) {
    const idVal = Number(params[0]);
    const originalLength = data.departments.length;
    data.departments = data.departments.filter(x => x.id !== idVal);
    // clean references in employees & positions
    data.employees.forEach(emp => {
      if (emp.department_id === idVal) emp.department_id = null;
    });
    data.positions.forEach(pos => {
      if (pos.department_id === idVal) pos.department_id = null;
    });
    writeJSON(data);
    return [{ affectedRows: originalLength - data.departments.length }];
  }

  // 9. SELECT POSITIONS
  if (normalizedSql.includes('select') && normalizedSql.includes('from positions')) {
    const joined = data.positions.map(p => {
      const dept = data.departments.find(d => d.id === p.department_id);
      return {
        ...p,
        department_name: dept ? dept.name : null
      };
    });

    if (normalizedSql.includes('where id =') || normalizedSql.includes('where p.id =')) {
      const pId = Number(params[0]);
      const match = joined.find(x => x.id === pId);
      return [match ? [match] : []];
    }
    return [joined];
  }

  // 10. INSERT POSITION
  if (normalizedSql.includes('insert into positions')) {
    const newPos = {
      id: data.positions.length > 0 ? Math.max(...data.positions.map(x => x.id)) + 1 : 1,
      title: params[0],
      department_id: params[1] ? Number(params[1]) : null,
      basic_salary: Number(params[2]),
      created_at: new Date()
    };
    data.positions.push(newPos);
    writeJSON(data);
    return [{ insertId: newPos.id, affectedRows: 1 }];
  }

  // 11. UPDATE POSITION
  if (normalizedSql.includes('update positions')) {
    const idVal = Number(params[3]);
    const index = data.positions.findIndex(x => x.id === idVal);
    if (index !== -1) {
      data.positions[index].title = params[0];
      data.positions[index].department_id = params[1] ? Number(params[1]) : null;
      data.positions[index].basic_salary = Number(params[2]);
      writeJSON(data);
      return [{ affectedRows: 1 }];
    }
    return [{ affectedRows: 0 }];
  }

  // 12. DELETE POSITION
  if (normalizedSql.includes('delete from positions')) {
    const idVal = Number(params[0]);
    const originalLength = data.positions.length;
    data.positions = data.positions.filter(x => x.id !== idVal);
    data.employees.forEach(emp => {
      if (emp.position_id === idVal) emp.position_id = null;
    });
    writeJSON(data);
    return [{ affectedRows: originalLength - data.positions.length }];
  }

  // 13. SELECT EMPLOYEES
  if (normalizedSql.includes('select') && normalizedSql.includes('from employees')) {
    const joined = data.employees.map(e => {
      const dept = data.departments.find(d => d.id === e.department_id);
      const pos = data.positions.find(p => p.id === e.position_id);
      return {
        ...e,
        department_name: dept ? dept.name : null,
        position_title: pos ? pos.title : null
      };
    });

    if (normalizedSql.includes('where e.id =') || normalizedSql.includes('where id =')) {
      const eId = Number(params[0]);
      const match = joined.find(x => x.id === eId);
      return [match ? [match] : []];
    }
    return [joined];
  }

  // 14. INSERT EMPLOYEE
  if (normalizedSql.includes('insert into employees')) {
    const newEmp = {
      id: data.employees.length > 0 ? Math.max(...data.employees.map(x => x.id)) + 1 : 1,
      first_name: params[0],
      last_name: params[1],
      email: params[2],
      phone: params[3],
      hire_date: params[4],
      department_id: params[5] ? Number(params[5]) : null,
      position_id: params[6] ? Number(params[6]) : null,
      status: params[7] || 'active',
      salary: Number(params[8]),
      created_at: new Date()
    };
    data.employees.push(newEmp);
    writeJSON(data);
    return [{ insertId: newEmp.id, affectedRows: 1 }];
  }

  // 15. UPDATE EMPLOYEE
  if (normalizedSql.includes('update employees')) {
    const idVal = Number(params[9]);
    const index = data.employees.findIndex(x => x.id === idVal);
    if (index !== -1) {
      data.employees[index].first_name = params[0];
      data.employees[index].last_name = params[1];
      data.employees[index].email = params[2];
      data.employees[index].phone = params[3];
      data.employees[index].hire_date = params[4];
      data.employees[index].department_id = params[5] ? Number(params[5]) : null;
      data.employees[index].position_id = params[6] ? Number(params[6]) : null;
      data.employees[index].status = params[7];
      data.employees[index].salary = Number(params[8]);
      writeJSON(data);
      return [{ affectedRows: 1 }];
    }
    return [{ affectedRows: 0 }];
  }

  // 16. DELETE EMPLOYEE
  if (normalizedSql.includes('delete from employees')) {
    const idVal = Number(params[0]);
    const originalLength = data.employees.length;
    data.employees = data.employees.filter(x => x.id !== idVal);
    writeJSON(data);
    return [{ affectedRows: originalLength - data.employees.length }];
  }

  throw new Error(`Unsupported SQL command in JSON Fallback Mode: "${sql}"`);
}

// Unified query wrapper
async function query(sql, params) {
  if (isFallbackMode) {
    return runJsonFallbackQuery(sql, params);
  }
  return pool.query(sql, params);
}

module.exports = {
  connectToDatabase,
  query,
  getIsFallbackMode: () => isFallbackMode
};
