import React from 'react';
import TeacherPanel from './TeacherPanel';

/**
 * Komponen Wrapper Halaman PanelGuru
 * Mendelegasikan seluruh tampilan dan fungsionalitas ke TeacherPanel.jsx
 */
export default function PanelGuru(props) {
  return <TeacherPanel {...props} />;
}

export { TeacherPanel };
