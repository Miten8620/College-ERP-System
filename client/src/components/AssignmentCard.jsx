// import React, { useState } from 'react';
// import { FaFileUpload, FaCheckCircle, FaClock } from 'react-icons/fa';

// const AssignmentCard = ({ assignment, onUpload }) => {
//   const [selectedFile, setSelectedFile] = useState(null);
//   const isSubmitted = assignment.status === 'Submitted';

//   const handleFileChange = (e) => {
//     setSelectedFile(e.target.files[0]);
//   };

//   return (
//     <div className={`assignment-card glass-morphic ${isSubmitted ? 'submitted' : ''}`}>
//       <div className="assignment-info">
//         <span className="subject-tag">{assignment.subject_name}</span>
//         <h3>{assignment.title}</h3>
//         <p className="deadline">
//           <FaClock /> Deadline: {assignment.deadline}
//         </p>
//       </div>

//       <div className="assignment-action">
//         {isSubmitted ? (
//           <div className="success-status">
//             <FaCheckCircle /> <span>Submitted</span>
//           </div>
//         ) : (
//           <div className="upload-box">
//             <input
//               type="file"
//               id={`file-${assignment.id}`}
//               hidden
//               onChange={handleFileChange}
//             />
//             <label htmlFor={`file-${assignment.id}`} className="file-label">
//               {selectedFile ? selectedFile.name : 'Choose File'}
//             </label>
//             {selectedFile && (
//               <button className="upload-btn" onClick={() => onUpload(assignment.id, selectedFile)}>
//                 <FaFileUpload /> Submit
//               </button>
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default AssignmentCard;
