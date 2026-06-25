// import React from 'react';

// const GradeRow = ({ subject }) => {
//   // Color coding for grades
//   const getGradeClass = (grade) => {
//     const map = { 'AA': 'grade-excellent', 'AB': 'grade-good', 'BB': 'grade-average' };
//     return map[grade] || 'grade-default';
//   };

//   return (
//     <tr className="grade-row">
//       <td>{subject.subject_code}</td>
//       <td>{subject.subject_name}</td>
//       <td>{subject.mid_sem_marks}</td>
//       <td>{subject.end_sem_marks}</td>
//       <td><strong>{subject.mid_sem_marks + subject.end_sem_marks}</strong></td>
//       <td>
//         <span className={`grade-badge ${getGradeClass(subject.grade)}`}>
//           {subject.grade}
//         </span>
//       </td>
//     </tr>
//   );
// };

// export default GradeRow;
