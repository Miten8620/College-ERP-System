import db from "../config/db.js";

const AdminModel = {
  getSystemStats: () =>
    db.execute(`
            SELECT 
                (SELECT COUNT(*) FROM student_details) as student_count,
                (SELECT COUNT(*) FROM faculty_details) as faculty_count,
                (SELECT COUNT(*) FROM department_master) as dept_count,
                (SELECT SUM(amount) FROM fees WHERE status = 'Paid') as total_revenue
        `),

  addDepartment: (data) =>
    db.execute(
      "INSERT INTO department_master (dept_name, dept_code, hode_name) VALUES (?, ?, ?)",
      [data.name, data.code, data.hod],
    ),

  addCourse: (data) =>
    db.execute(
      "INSERT INTO course_master (course_code, course_name, department, credits, semester) VALUES (?, ?, ?, ?, ?)",
      [data.code, data.name, data.dept, data.credits, data.sem],
    ),

  registerStudent: (data) =>
    db.execute(
      `INSERT INTO student_details 
            (enrollment_no, full_name, email, department, semester, batch_year, contact_no) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.enrollment,
        data.name,
        data.email,
        data.dept,
        data.sem,
        data.batch,
        data.phone,
      ],
    ),

  registerFaculty: (data) =>
    db.execute(
      `INSERT INTO faculty_details 
            (faculty_id, full_name, email, department, profession, experience) 
            VALUES (?, ?, ?, ?, ?, ?)`,
      [data.fid, data.name, data.email, data.dept, data.profession, data.exp],
    ),

  postGlobalNotice: (data) =>
    db.execute(
      "INSERT INTO notices (title, description, target_audience, created_by) VALUES (?, ?, ?, ?)",
      [data.title, data.description, data.target, data.admin_id],
    ),

  getPendingFees: () =>
    db.execute('SELECT * FROM fees WHERE status = "Pending"'),

  removeUser: (table, idColumn, id) =>
    db.execute(`DELETE FROM ${table} WHERE ${idColumn} = ?`, [id]),

  getPendingEvents: () =>
    db.execute('SELECT * FROM events WHERE status = "Pending"'),

  updateEventStatus: (event_id, status, remarks) =>
    db.execute(
      "UPDATE events SET status = ?, admin_remarks = ? WHERE event_id = ?",
      [status, remarks, event_id],
    ),

  addBudgetTransaction: (data) =>
    db.execute(
      `INSERT INTO budget_logs 
            (event_name, category, amount, transaction_type, date, description, processed_by) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.event,
        data.category,
        data.amount,
        data.type,
        data.date,
        data.desc,
        data.admin_id,
      ],
    ),

  getBudgetSummary: () =>
    db.execute(`
            SELECT 
                category, 
                SUM(CASE WHEN transaction_type = 'Income' THEN amount ELSE 0 END) as total_income,
                SUM(CASE WHEN transaction_type = 'Expense' THEN amount ELSE 0 END) as total_expense
            FROM budget_logs 
            GROUP BY category
        `),

  addSponsor: (data) =>
    db.execute(
      "INSERT INTO sponsors (name, amount_committed, contact_person, status) VALUES (?, ?, ?, ?)",
      [data.name, data.amount, data.contact, data.status],
    ),
};

export default AdminModel;
