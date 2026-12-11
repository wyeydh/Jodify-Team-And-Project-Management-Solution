import SkeletonLoader from './SkeletonLoader';

/**
 * LoadingSkeleton.jsx
 * Backwards-compatible wrapper that directs to the enhanced SkeletonLoader.
 */
export default function LoadingSkeleton(props) {
  return <SkeletonLoader {...props} />;
}
