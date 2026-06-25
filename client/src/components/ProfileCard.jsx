// import React from 'react';
// import { FaEdit, FaCamera } from 'react-icons/fa';

// const ProfileCard = ({ student, isEditing, onEditToggle, onUpdate, setStudent }) => {
//   return (
//     <div className="profile-card glass-morphic">
//       <div className="avatar-section">
//         <img src={student.profilePic} alt="Profile" className="large-avatar" />
//         {isEditing && (
//           <label className="upload-icon">
//             <FaCamera />
//             <input type="file" hidden />
//           </label>
//         )}
//       </div>

//       <div className="info-section">
//         {isEditing ? (
//           <div className="edit-form">
//             <input
//               type="text"
//               value={student.name}
//               onChange={(e) => setStudent({...student, name: e.target.value})}
//             />
//             <button className="save-btn" onClick={onUpdate}>Save Details</button>
//           </div>
//         ) : (
//           <>
//             <h2>{student.name}</h2>
//             <p className="enrollment-id">ID: {student.enrollmentId}</p>
//             <p className="college-name">{student.college}</p>
//             <button className="edit-trigger" onClick={onEditToggle}>
//               <FaEdit /> Edit Profile
//             </button>
//           </>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ProfileCard;
