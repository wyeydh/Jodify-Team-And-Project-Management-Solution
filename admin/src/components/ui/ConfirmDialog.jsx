import { AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ButtonLoader from './ButtonLoader';

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, loading = false }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md p-6 border border-gray-100 dark:border-gray-800 z-10"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold">{title || 'Confirm Delete'}</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-6">{message || 'Are you sure? This action cannot be undone.'}</p>
            <div className="flex justify-end gap-3">
              <button onClick={onClose} disabled={loading} className="btn-secondary disabled:opacity-50">Cancel</button>
              <ButtonLoader
                onClick={onConfirm}
                loading={loading}
                loadingText="Deleting..."
                variant="danger"
              >
                Delete
              </ButtonLoader>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
