// import React from 'react';
// import { FaSignOutAlt, FaUserCircle } from 'react-icons/fa';

// const Navbar = () => {
//   const userEmail = localStorage.getItem('userEmail') || 'Student';

//   // THE NUCLEAR LOGOUT
//   const handleLogout = () => {
//     localStorage.clear(); // Wipe data
//     window.location.href = '/login'; // Force Reload
//   };

//   return (
//     <nav style={{
//       background: 'white',
//       padding: '15px 30px',
//       display: 'flex',
//       justifyContent: 'space-between',
//       alignItems: 'center',
//       borderBottom: '1px solid #ddd'
//     }}>
//       <h3 style={{ margin: 0 }}>Student ERP</h3>

//       <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
//         <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
//           <FaUserCircle /> {userEmail}
//         </span>

//         <button
//           onClick={handleLogout}
//           style={{
//             background: '#d33',
//             color: 'white',
//             border: 'none',
//             padding: '8px 16px',
//             borderRadius: '4px',
//             cursor: 'pointer',
//             fontWeight: 'bold'
//           }}
//         >
//           <FaSignOutAlt style={{ marginRight: '5px' }}/> Logout
//         </button>
//       </div>
//     </nav>
//   );
// };

// export default Navbar;
