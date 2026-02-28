/**
 * Seed Script: Pre-loads assignments into MongoDB and sample data into PostgreSQL.
 * Run with: npm run seed
 *
 * This simulates the admin pre-inserting data.
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const mongoose = require('mongoose');
const { Pool } = require('pg');
const Assignment = require('../models/Assignment');
const User = require('../models/User');

const pgPool = new Pool({
    host: process.env.PG_HOST || 'localhost',
    port: parseInt(process.env.PG_PORT || '5432', 10),
    user: process.env.PG_USER || 'postgres',
    password: process.env.PG_PASSWORD || '',
    database: process.env.PG_DATABASE || 'ciphersql_sandbox',
});

// ============================================================
// PostgreSQL: Create tables + insert sample data
// ============================================================
const pgSeedSQL = `
-- Assignment 1: E-Commerce Orders Dataset
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS products CASCADE;

CREATE TABLE customers (
  customer_id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  city VARCHAR(50),
  country VARCHAR(50),
  joined_at DATE DEFAULT CURRENT_DATE
);

CREATE TABLE products (
  product_id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50),
  price NUMERIC(10, 2) NOT NULL,
  stock INTEGER DEFAULT 0
);

CREATE TABLE orders (
  order_id SERIAL PRIMARY KEY,
  customer_id INTEGER REFERENCES customers(customer_id),
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW(),
  total_amount NUMERIC(10, 2)
);

CREATE TABLE order_items (
  item_id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(order_id),
  product_id INTEGER REFERENCES products(product_id),
  quantity INTEGER NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL
);

-- Sample customers
INSERT INTO customers (name, email, city, country, joined_at) VALUES
  ('Alice Johnson', 'alice@example.com', 'New York', 'USA', '2023-01-15'),
  ('Bob Smith', 'bob@example.com', 'London', 'UK', '2023-03-22'),
  ('Carol White', 'carol@example.com', 'Toronto', 'Canada', '2023-06-10'),
  ('David Brown', 'david@example.com', 'Sydney', 'Australia', '2023-08-05'),
  ('Eva Martinez', 'eva@example.com', 'New York', 'USA', '2023-09-18'),
  ('Frank Lee', 'frank@example.com', 'Berlin', 'Germany', '2023-11-02'),
  ('Grace Kim', 'grace@example.com', 'Seoul', 'South Korea', '2024-01-14'),
  ('Henry Chen', 'henry@example.com', 'Shanghai', 'China', '2024-02-28');

-- Sample products
INSERT INTO products (name, category, price, stock) VALUES
  ('Laptop Pro 15', 'Electronics', 1299.99, 45),
  ('Wireless Mouse', 'Electronics', 29.99, 200),
  ('Office Chair', 'Furniture', 349.99, 30),
  ('Standing Desk', 'Furniture', 599.99, 15),
  ('USB-C Hub', 'Electronics', 49.99, 150),
  ('Python Handbook', 'Books', 39.99, 80),
  ('SQL Mastery', 'Books', 34.99, 120),
  ('Noise Cancelling Headphones', 'Electronics', 249.99, 60),
  ('Mechanical Keyboard', 'Electronics', 129.99, 90),
  ('Monitor 27inch', 'Electronics', 449.99, 25);

-- Sample orders
INSERT INTO orders (customer_id, status, created_at, total_amount) VALUES
  (1, 'completed', '2024-01-05 10:30:00', 1329.98),
  (2, 'completed', '2024-01-12 14:20:00', 379.98),
  (1, 'completed', '2024-02-01 09:15:00', 49.99),
  (3, 'pending', '2024-02-14 11:00:00', 599.99),
  (4, 'completed', '2024-02-20 16:45:00', 249.99),
  (5, 'shipped', '2024-03-01 08:30:00', 164.98),
  (2, 'completed', '2024-03-10 13:00:00', 79.98),
  (6, 'completed', '2024-03-15 17:30:00', 449.99),
  (7, 'cancelled', '2024-03-18 10:00:00', 34.99),
  (1, 'completed', '2024-03-22 12:30:00', 129.99);

-- Sample order items
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  (1, 1, 1, 1299.99), (1, 2, 1, 29.99),
  (2, 3, 1, 349.99), (2, 2, 1, 29.99),
  (3, 5, 1, 49.99),
  (4, 4, 1, 599.99),
  (5, 8, 1, 249.99),
  (6, 6, 1, 39.99), (6, 7, 1, 34.99), (6, 2, 3, 29.99),
  (7, 6, 1, 39.99), (7, 7, 1, 39.99),
  (8, 10, 1, 449.99),
  (9, 7, 1, 34.99),
  (10, 9, 1, 129.99);

-- Assignment 2: Employee HR Dataset  
DROP TABLE IF EXISTS salaries CASCADE;
DROP TABLE IF EXISTS employees CASCADE;
DROP TABLE IF EXISTS departments CASCADE;

CREATE TABLE departments (
  dept_id SERIAL PRIMARY KEY,
  dept_name VARCHAR(100) NOT NULL,
  location VARCHAR(100),
  budget NUMERIC(12, 2)
);

CREATE TABLE employees (
  emp_id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  dept_id INTEGER REFERENCES departments(dept_id),
  manager_id INTEGER REFERENCES employees(emp_id),
  hire_date DATE,
  job_title VARCHAR(100)
);

CREATE TABLE salaries (
  salary_id SERIAL PRIMARY KEY,
  emp_id INTEGER REFERENCES employees(emp_id),
  amount NUMERIC(10, 2),
  effective_date DATE,
  salary_type VARCHAR(20) DEFAULT 'annual'
);

INSERT INTO departments (dept_name, location, budget) VALUES
  ('Engineering', 'San Francisco', 5000000.00),
  ('Marketing', 'New York', 2000000.00),
  ('Sales', 'Chicago', 3000000.00),
  ('HR', 'Austin', 1500000.00),
  ('Finance', 'Boston', 2500000.00);

INSERT INTO employees (name, email, dept_id, manager_id, hire_date, job_title) VALUES
  ('Sarah Connor', 'sarah@company.com', 1, NULL, '2019-03-15', 'CTO'),
  ('John Doe', 'john@company.com', 1, 1, '2020-06-01', 'Senior Engineer'),
  ('Jane Smith', 'jane@company.com', 2, NULL, '2018-11-20', 'Marketing Director'),
  ('Mike Wilson', 'mike@company.com', 3, NULL, '2020-01-10', 'Sales Manager'),
  ('Lisa Brown', 'lisa@company.com', 1, 1, '2021-08-15', 'Engineer'),
  ('Tom Davis', 'tom@company.com', 2, 3, '2022-02-28', 'Marketing Analyst'),
  ('Anna Taylor', 'anna@company.com', 3, 4, '2021-05-20', 'Sales Rep'),
  ('Chris Lee', 'chris@company.com', 4, NULL, '2019-09-10', 'HR Manager'),
  ('Emma Garcia', 'emma@company.com', 5, NULL, '2020-07-22', 'Finance Director'),
  ('Ryan Martinez', 'ryan@company.com', 1, 2, '2023-01-15', 'Junior Engineer');

INSERT INTO salaries (emp_id, amount, effective_date) VALUES
  (1, 180000, '2023-01-01'),
  (2, 140000, '2023-01-01'),
  (3, 130000, '2023-01-01'),
  (4, 120000, '2023-01-01'),
  (5, 110000, '2023-01-01'),
  (6, 85000, '2023-01-01'),
  (7, 75000, '2023-01-01'),
  (8, 100000, '2023-01-01'),
  (9, 150000, '2023-01-01'),
  (10, 90000, '2023-01-01');
`;

// ============================================================
// MongoDB: Assignment definitions
// ============================================================
const assignments = [
    {
        title: 'Find Top Customers by Spending',
        description: 'Use aggregate functions and GROUP BY to analyze customer spending in an e-commerce database.',
        difficulty: 'medium',
        topic: 'Aggregation',
        question: 'Write a SQL query to find the top 3 customers (by name) who have spent the most money in total across all their completed orders. Show their name, city, and total amount spent.',
        hints: [
            'Think about which tables you need to join to connect customers with their orders.',
            'Consider filtering orders by their status before calculating totals.',
            'GROUP BY and ORDER BY will be important here.',
        ],
        expectedConceptsToUse: ['JOIN', 'GROUP BY', 'ORDER BY', 'SUM', 'LIMIT', 'WHERE'],
        tableSchemas: [
            {
                tableName: 'customers',
                columns: [
                    { name: 'customer_id', type: 'SERIAL', constraints: 'PRIMARY KEY' },
                    { name: 'name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
                    { name: 'email', type: 'VARCHAR(100)', constraints: 'UNIQUE NOT NULL' },
                    { name: 'city', type: 'VARCHAR(50)', constraints: '' },
                    { name: 'country', type: 'VARCHAR(50)', constraints: '' },
                    { name: 'joined_at', type: 'DATE', constraints: '' },
                ],
            },
            {
                tableName: 'orders',
                columns: [
                    { name: 'order_id', type: 'SERIAL', constraints: 'PRIMARY KEY' },
                    { name: 'customer_id', type: 'INTEGER', constraints: 'FK → customers' },
                    { name: 'status', type: 'VARCHAR(20)', constraints: '' },
                    { name: 'created_at', type: 'TIMESTAMP', constraints: '' },
                    { name: 'total_amount', type: 'NUMERIC(10,2)', constraints: '' },
                ],
            },
        ],
        tags: ['e-commerce', 'aggregation', 'joins'],
        isActive: true,
    },
    {
        title: 'Product Category Revenue Report',
        description: 'Analyze product sales by category using JOINs across multiple tables.',
        difficulty: 'hard',
        topic: 'JOIN + Aggregation',
        question: 'Write a query to generate a revenue report showing each product category, the total number of items sold, and total revenue generated. Only include categories that have at least 2 distinct products sold. Order by total revenue descending.',
        hints: [
            'You will need to join at least 3 tables: products, order_items, and potentially orders.',
            'COUNT(DISTINCT ...) can count unique items, while SUM counts total quantities.',
            'HAVING clause lets you filter on aggregated values.',
        ],
        expectedConceptsToUse: ['JOIN', 'GROUP BY', 'HAVING', 'SUM', 'COUNT', 'ORDER BY'],
        tableSchemas: [
            {
                tableName: 'products',
                columns: [
                    { name: 'product_id', type: 'SERIAL', constraints: 'PRIMARY KEY' },
                    { name: 'name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
                    { name: 'category', type: 'VARCHAR(50)', constraints: '' },
                    { name: 'price', type: 'NUMERIC(10,2)', constraints: 'NOT NULL' },
                    { name: 'stock', type: 'INTEGER', constraints: '' },
                ],
            },
            {
                tableName: 'order_items',
                columns: [
                    { name: 'item_id', type: 'SERIAL', constraints: 'PRIMARY KEY' },
                    { name: 'order_id', type: 'INTEGER', constraints: 'FK → orders' },
                    { name: 'product_id', type: 'INTEGER', constraints: 'FK → products' },
                    { name: 'quantity', type: 'INTEGER', constraints: 'NOT NULL' },
                    { name: 'unit_price', type: 'NUMERIC(10,2)', constraints: 'NOT NULL' },
                ],
            },
        ],
        tags: ['e-commerce', 'revenue', 'joins', 'having'],
        isActive: true,
    },
    {
        title: 'Department Salary Statistics',
        description: 'Practice GROUP BY and aggregate functions with an employee HR dataset.',
        difficulty: 'easy',
        topic: 'Aggregation',
        question: 'Write a SQL query to show each department name along with: the number of employees in it, the average salary, and the highest salary. Sort by average salary in descending order.',
        hints: [
            'Start by thinking about which tables hold department names and which hold salary data.',
            'AVG() and MAX() are the aggregate functions you need.',
            'You will need to JOIN tables to combine department and salary information.',
        ],
        expectedConceptsToUse: ['JOIN', 'GROUP BY', 'AVG', 'MAX', 'COUNT', 'ORDER BY'],
        tableSchemas: [
            {
                tableName: 'departments',
                columns: [
                    { name: 'dept_id', type: 'SERIAL', constraints: 'PRIMARY KEY' },
                    { name: 'dept_name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
                    { name: 'location', type: 'VARCHAR(100)', constraints: '' },
                    { name: 'budget', type: 'NUMERIC(12,2)', constraints: '' },
                ],
            },
            {
                tableName: 'employees',
                columns: [
                    { name: 'emp_id', type: 'SERIAL', constraints: 'PRIMARY KEY' },
                    { name: 'name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
                    { name: 'dept_id', type: 'INTEGER', constraints: 'FK → departments' },
                    { name: 'job_title', type: 'VARCHAR(100)', constraints: '' },
                    { name: 'hire_date', type: 'DATE', constraints: '' },
                ],
            },
            {
                tableName: 'salaries',
                columns: [
                    { name: 'salary_id', type: 'SERIAL', constraints: 'PRIMARY KEY' },
                    { name: 'emp_id', type: 'INTEGER', constraints: 'FK → employees' },
                    { name: 'amount', type: 'NUMERIC(10,2)', constraints: '' },
                    { name: 'effective_date', type: 'DATE', constraints: '' },
                ],
            },
        ],
        tags: ['hr', 'employees', 'aggregation'],
        isActive: true,
    },
    {
        title: 'Find Customers Without Orders',
        description: 'Practice LEFT JOIN and NULL filtering to find records with no matches.',
        difficulty: 'easy',
        topic: 'JOIN',
        question: 'Write a query to find all customers who have never placed any order. Show their name, email, and the country they are from.',
        hints: [
            'Think about which type of JOIN keeps all records from one table even when there is no match.',
            'When there is no match in a LEFT JOIN, what value appears in the joined columns?',
            'WHERE with IS NULL on the joined table column is the key.',
        ],
        expectedConceptsToUse: ['LEFT JOIN', 'WHERE', 'IS NULL'],
        tableSchemas: [
            {
                tableName: 'customers',
                columns: [
                    { name: 'customer_id', type: 'SERIAL', constraints: 'PRIMARY KEY' },
                    { name: 'name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
                    { name: 'email', type: 'VARCHAR(100)', constraints: '' },
                    { name: 'country', type: 'VARCHAR(50)', constraints: '' },
                ],
            },
            {
                tableName: 'orders',
                columns: [
                    { name: 'order_id', type: 'SERIAL', constraints: 'PRIMARY KEY' },
                    { name: 'customer_id', type: 'INTEGER', constraints: 'FK → customers' },
                    { name: 'status', type: 'VARCHAR(20)', constraints: '' },
                    { name: 'total_amount', type: 'NUMERIC(10,2)', constraints: '' },
                ],
            },
        ],
        tags: ['joins', 'null', 'left-join'],
        isActive: true,
    },
    {
        title: 'Employees Earning Above Department Average',
        description: 'Use subqueries to compare individual values to group-level statistics.',
        difficulty: 'hard',
        topic: 'Subquery',
        question: 'Find all employees whose salary is higher than the average salary of their own department. Display the employee name, job title, department name, their salary, and the department average salary.',
        hints: [
            'You will need a subquery or CTE to calculate the average salary per department.',
            'Correlated subqueries can reference the outer query. Think about what to correlate on.',
            'Consider using a JOIN with a derived table (subquery in FROM clause) as an alternative approach.',
        ],
        expectedConceptsToUse: ['Subquery', 'JOIN', 'AVG', 'GROUP BY', 'Correlated Subquery'],
        tableSchemas: [
            {
                tableName: 'employees',
                columns: [
                    { name: 'emp_id', type: 'SERIAL', constraints: 'PRIMARY KEY' },
                    { name: 'name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
                    { name: 'dept_id', type: 'INTEGER', constraints: 'FK → departments' },
                    { name: 'job_title', type: 'VARCHAR(100)', constraints: '' },
                ],
            },
            {
                tableName: 'salaries',
                columns: [
                    { name: 'salary_id', type: 'SERIAL', constraints: 'PRIMARY KEY' },
                    { name: 'emp_id', type: 'INTEGER', constraints: 'FK → employees' },
                    { name: 'amount', type: 'NUMERIC(10,2)', constraints: '' },
                ],
            },
            {
                tableName: 'departments',
                columns: [
                    { name: 'dept_id', type: 'SERIAL', constraints: 'PRIMARY KEY' },
                    { name: 'dept_name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
                ],
            },
        ],
        tags: ['subquery', 'correlated', 'hr'],
        isActive: true,
    },
];

// ============================================================
// Main seed function
// ============================================================
const seed = async () => {
    console.log('🌱 Starting CipherSQLStudio seed...\n');

    // Connect MongoDB
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/ciphersqlstudio';
        await mongoose.connect(mongoUri);
        console.log('✅ MongoDB connected');
    } catch (e) {
        console.error('❌ MongoDB connection failed:', e.message);
        process.exit(1);
    }

    // Seed PostgreSQL
    try {
        await pgPool.query(pgSeedSQL);
        console.log('✅ PostgreSQL tables created and seeded');
    } catch (e) {
        console.error('❌ PostgreSQL seed failed:', e.message);
    }

    // Seed MongoDB assignments
    await Assignment.deleteMany({});
    await Assignment.insertMany(assignments);
    console.log(`✅ Inserted ${assignments.length} assignments into MongoDB`);

    // Seed default admin user
    await User.deleteMany({});
    await User.create({
        username: 'admin',
        email: 'admin@ciphersql.com',
        password: 'password123',
        role: 'admin'
    });
    console.log('✅ Created default admin user (admin@ciphersql.com / password123)');

    console.log('\n🎉 Seed complete! CipherSQLStudio is ready.');
    await mongoose.disconnect();
    await pgPool.end();
    process.exit(0);
};

seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});
