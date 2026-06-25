import axios from "axios"; // Swapped require for import

const BASE_URL = "http://localhost:3000/api/student";

// Use a real student record from your MySQL database to test
const TEST_STUDENT = {
  email: "student1@spcet.ca.in",
  password: "password123",
  enrollment_no: "210420107001",
  role: "student",
};

const runTests = async () => {
  try {
    console.log("🚀 Starting Backend API Tests in ESM Mode...");

    // 1. Test Login & Get Token
    const loginRes = await axios.post(`${BASE_URL}/login`, {
      email: TEST_STUDENT.email,
      password: TEST_STUDENT.password,
      role: TEST_STUDENT.role,
    });

    const token = loginRes.data.token;
    console.log("✅ Login Successful. Token Received.");

    // Setup Headers for Protected Routes
    const config = { headers: { Authorization: `Bearer ${token}` } };

    // 2. Define Endpoints to Test
    const endpoints = [
      { name: "Profile", url: `/profile/${TEST_STUDENT.enrollment_no}` },
      { name: "Attendance", url: `/attendance/${TEST_STUDENT.enrollment_no}` },
      { name: "Fees", url: `/fees/${TEST_STUDENT.enrollment_no}` },
      { name: "Marksheet", url: `/marksheet/${TEST_STUDENT.enrollment_no}` },
      {
        name: "Assignments",
        url: `/assignments/${TEST_STUDENT.enrollment_no}`,
      },
      {
        name: "Leave Status",
        url: `/leave-status/${TEST_STUDENT.enrollment_no}`,
      },
      { name: "Timetable", url: `/timetable?dept=CE` },
      { name: "Materials", url: `/materials` },
    ];

    // 3. Run all GET tests
    for (const endpoint of endpoints) {
      try {
        const res = await axios.get(`${BASE_URL}${endpoint.url}`, config);
        // Check if data is an array or object
        const count = Array.isArray(res.data.data) ? res.data.data.length : "1";
        console.log(`✅ ${endpoint.name}: Success (${count} item(s) found)`);
      } catch (err) {
        console.error(
          `❌ ${endpoint.name}: Failed -> ${err.response?.data?.message || err.message}`,
        );
      }
    }

    // 4. Test Leave Application (POST)
    try {
      const leaveRes = await axios.post(
        `${BASE_URL}/apply-leave`,
        {
          enrollment_no: TEST_STUDENT.enrollment_no,
          reason: "Automated Test Leave for Akiyam 3.0 Planning",
          from_date: "2026-03-25", // Match your leaveController.js column names
          to_date: "2026-03-28",
        },
        config,
      );
      console.log(`✅ Apply Leave: Success -> ${leaveRes.data.message}`);
    } catch (err) {
      console.error(
        `❌ Apply Leave: Failed -> ${err.response?.data?.message || err.message}`,
      );
    }

    console.log("\n🏁 All tests completed!");
  } catch (error) {
    console.error(
      "🔥 Critical Test Error:",
      error.response?.data?.message || error.message,
    );
  }
};

runTests();
