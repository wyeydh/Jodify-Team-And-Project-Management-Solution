/**
 * PageLoader.jsx
 * Clean, lightweight page wrapper without layout animation artifacts.
 */
export const pageItemVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export default function PageLoader({ children, className = '' }) {
  return (
    <div className={`space-y-6 animate-fade-in ${className}`}>
      {children}
    </div>
  );
}
