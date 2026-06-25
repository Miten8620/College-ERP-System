// import React from 'react';
// import { FaPrint, FaRegTimesCircle } from 'react-icons/fa';
// import './Receipt.css';

// const Receipt = ({ feeData, onClose }) => {
//   if (!feeData) return null;

//   const transactionId = `TXN${Math.floor(100000 + Math.random() * 900000)}`;

//   return (
//     <div className="receipt-overlay no-print">
//       <div className="receipt-paper-a4">
//         {/* Close Button - Hidden during print */}
//         <button className="close-receipt no-print" onClick={onClose}>
//           <FaRegTimesCircle />
//         </button>

//         {/* --- PRINTABLE AREA STARTS --- */}
//         <div className="printable-content">
//           <div className="receipt-header-official">
//             <div className="college-logo-placeholder">SP</div>
//             <div className="college-info">
//               <h2>SARDAR PATEL COLLEGE OF ENGINEERING</h2>
//               <p>Bhavan's Campus, Munshi Nagar, Andheri (West), Mumbai</p>
//               <p><strong>OFFICIAL FEE RECEIPT</strong></p>
//             </div>
//           </div>

//           <div className="receipt-meta-row">
//             <span><strong>Receipt No:</strong> {transactionId}</span>
//             <span><strong>Date:</strong> {new Date().toLocaleDateString()}</span>
//           </div>

//           <table className="receipt-table-official">
//             <thead>
//               <tr>
//                 <th>Description</th>
//                 <th className="text-right">Amount (₹)</th>
//               </tr>
//             </thead>
//             <tbody>
//               <tr>
//                 <td>{feeData.fee_type} - Semester 5</td>
//                 <td className="text-right">{feeData.paid_amount.toLocaleString()}</td>
//               </tr>
//               <tr className="blank-row"><td colSpan="2"></td></tr>
//               <tr className="total-row">
//                 <td><strong>TOTAL PAID</strong></td>
//                 <td className="text-right"><strong>₹{feeData.paid_amount.toLocaleString()}</strong></td>
//               </tr>
//             </tbody>
//           </table>

//           <div className="receipt-footer-official">
//             <div className="student-details-box">
//               <p><strong>Student:</strong> Tirth Parekh</p>
//               <p><strong>Enrollment:</strong> 220410107001</p>
//               <p><strong>Dept:</strong> Computer Engineering</p>
//             </div>
//             <div className="signature-box">
//               <div className="stamp-seal">PAID</div>
//               <p>Authorized Signatory</p>
//             </div>
//           </div>

//           <p className="disclaimer">Note: This is a computer-generated receipt and does not require a physical signature.</p>
//         </div>
//         {/* --- PRINTABLE AREA ENDS --- */}

//         <button className="print-btn-action no-print" onClick={() => window.print()}>
//           <FaPrint /> Print Official Receipt (A4)
//         </button>
//       </div>
//     </div>
//   );
// };

// export default Receipt;
