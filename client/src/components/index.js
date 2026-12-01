// Re-export common UI components
export { Modal, ConfirmModal, CsvModal } from './common/Modal.jsx';
export { Badge } from './common/Badge.jsx';
export { Skeleton, Empty, Toast } from './common/Feedback.jsx';
export { Notifications } from './common/Notifications.jsx';
export { ExportImportControls } from './common/ExportImportControls.jsx';
export { SearchInput } from './common/SearchInput.jsx';
export { IdBadgeModal } from './common/IdBadgeModal.jsx';
export { ActionSelectMenu } from './common/ActionSelectMenu.jsx';

// Re-export layout components
export { UserProfileMenu } from './layout/UserProfileMenu.jsx';

// Re-export domain features for clean backwards compatibility
export { StudentProfile } from '../features/students/StudentProfile.jsx';
export { StudentRegistrationFeeModal } from '../features/students/StudentRegistrationFeeModal.jsx';
export { PaymentReceiptModal } from '../features/fees/PaymentReceiptModal.jsx';
export { ConfirmPaymentModal } from '../features/fees/ConfirmPaymentModal.jsx';

// Re-export icons
export { Icon, IconButton } from '../icons.jsx';
