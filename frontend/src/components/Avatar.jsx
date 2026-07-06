import { getImageUrl, getInitials } from '../utils/helpers';
import { useState } from 'react';

const Avatar = ({ src, name, size = 'md', className = '' }) => {
  const [imgError, setImgError] = useState(false);
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-12 h-12 text-sm', lg: 'w-16 h-16 text-lg', xl: 'w-24 h-24 text-2xl' };
  const cls = `${sizes[size]} rounded-full flex-shrink-0 ${className}`;

  if (src && !imgError) {
    return (
      <img
        src={getImageUrl(src)}
        alt={name}
        className={`${cls} object-cover`}
        onError={() => setImgError(true)}
      />
    );
  }
  return (
    <div className={`${cls} bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold`}>
      {getInitials(name)}
    </div>
  );
};

export default Avatar;
