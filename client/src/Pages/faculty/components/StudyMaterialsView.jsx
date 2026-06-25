import React, { useState } from 'react';
import { FaBookOpen, FaCloudUploadAlt } from 'react-icons/fa';
import UploadMaterial from './UploadMaterial';
import ManageMaterials from './ManageMaterials';

const StudyMaterialsView = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // This function tells the management table to refresh after a new upload
  const handleRefresh = () => setRefreshTrigger(prev => prev + 1);

  return (
    <div className="split-layout-container">
      {/* LEFT PANEL: UPLOAD FORM */}
      <div className="layout-panel-left">
        <div className="panel-header">
          <h3><FaCloudUploadAlt /> Upload Material</h3>
          <p>Add PDF notes or manuals for students.</p>
        </div>
        <UploadMaterial onUploadSuccess={handleRefresh} />
      </div>

      {/* RIGHT PANEL: MANAGEMENT TABLE */}
      <div className="layout-panel-right">
        <div className="panel-header">
          <h3><FaBookOpen /> Published Resources</h3>
          <p>View or remove your shared materials.</p>
        </div>
        <ManageMaterials key={refreshTrigger} />
      </div>
    </div>
  );
};

export default StudyMaterialsView;