import { repo } from '../lib/repo/index.js';

export default function ProductPhoto({ image, alt, className = '', eager = false }) {
  return (
    <div className={`photo ${className}`}>
      {image ? (
        <img src={repo.imageUrl(image)} alt={alt} loading={eager ? 'eager' : 'lazy'} />
      ) : (
        <span className="photo-empty wordmark" role="img" aria-label={`${alt}, sin foto`}>
          chilling
        </span>
      )}
    </div>
  );
}
