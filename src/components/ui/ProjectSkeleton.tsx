import React from 'react';
import { Skeleton } from './Skeleton';

export const ProjectSkeleton: React.FC<{ isFeatured?: boolean }> = ({ isFeatured = false }) => {
  return (
    <div
      className={`relative flex flex-col card-dark overflow-hidden border border-border/60 rounded-2xl ${
        isFeatured ? 'md:col-span-2' : ''
      }`}
    >
      {/* Image Skeleton */}
      <Skeleton className={`w-full ${isFeatured ? 'aspect-[16/7]' : 'aspect-video'}`} />

      {/* Content Skeleton */}
      <div className='flex flex-col flex-grow p-5 sm:p-6 space-y-4'>
        <div className='space-y-2'>
          <Skeleton className='h-6 w-2/3' />
          <Skeleton className='h-4 w-full' />
          <Skeleton className='h-4 w-4/5' />
        </div>

        {/* Tech tags skeleton */}
        <div className='flex flex-wrap gap-2 pt-2'>
          <Skeleton className='h-5 w-16 rounded-full' />
          <Skeleton className='h-5 w-20 rounded-full' />
          <Skeleton className='h-5 w-14 rounded-full' />
        </div>

        {/* Action button skeleton */}
        <div className='flex gap-2 pt-4 border-t border-border/40'>
          <Skeleton className='h-9 flex-1 rounded-xl' />
          <Skeleton className='h-9 flex-1 rounded-xl' />
        </div>
      </div>
    </div>
  );
};

export default ProjectSkeleton;
