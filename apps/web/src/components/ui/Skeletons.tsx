'use client';

import { motion } from 'framer-motion';

const shimmer = {
  animate: {
    backgroundPosition: ['200% 0', '-200% 0'],
  },
  transition: {
    duration: 2,
    repeat: Infinity,
    ease: 'linear',
  },
};

export const MenuItemSkeleton = () => {
  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-lg border border-gray-100">
      {/* Image Skeleton */}
      <div className="h-48 bg-gradient-to-br from-gray-200 to-gray-300 relative overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
          style={{ backgroundSize: '200% 100%' }}
          {...shimmer}
        />
      </div>

      {/* Content Skeleton */}
      <div className="p-6 space-y-4">
        {/* Rating & Time */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-12 h-4 bg-gray-200 rounded-full relative overflow-hidden">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                style={{ backgroundSize: '200% 100%' }}
                {...shimmer}
              />
            </div>
          </div>
          <div className="w-16 h-4 bg-gray-200 rounded-full relative overflow-hidden">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              style={{ backgroundSize: '200% 100%' }}
              {...shimmer}
            />
          </div>
        </div>

        {/* Title */}
        <div className="w-3/4 h-6 bg-gray-200 rounded-lg relative overflow-hidden">
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
            style={{ backgroundSize: '200% 100%' }}
            {...shimmer}
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <div className="w-full h-4 bg-gray-200 rounded relative overflow-hidden">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              style={{ backgroundSize: '200% 100%' }}
              {...shimmer}
            />
          </div>
          <div className="w-2/3 h-4 bg-gray-200 rounded relative overflow-hidden">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              style={{ backgroundSize: '200% 100%' }}
              {...shimmer}
            />
          </div>
        </div>

        {/* Price & Button */}
        <div className="flex items-center justify-between pt-2">
          <div className="w-20 h-8 bg-gray-200 rounded-lg relative overflow-hidden">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              style={{ backgroundSize: '200% 100%' }}
              {...shimmer}
            />
          </div>
          <div className="w-10 h-10 bg-gray-200 rounded-full relative overflow-hidden">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              style={{ backgroundSize: '200% 100%' }}
              {...shimmer}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const MenuPreviewSkeleton = () => {
  return (
    <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
      <div className="container mx-auto px-4">
        {/* Header Skeleton */}
        <div className="text-center mb-16">
          <div className="w-96 h-12 bg-gray-200 rounded-lg mx-auto mb-6 relative overflow-hidden">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              style={{ backgroundSize: '200% 100%' }}
              {...shimmer}
            />
          </div>
          <div className="w-2/3 h-6 bg-gray-200 rounded mx-auto relative overflow-hidden">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              style={{ backgroundSize: '200% 100%' }}
              {...shimmer}
            />
          </div>
        </div>

        {/* Category Filter Skeleton */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="w-28 h-12 bg-gray-200 rounded-full relative overflow-hidden">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                style={{ backgroundSize: '200% 100%' }}
                {...shimmer}
              />
            </div>
          ))}
        </div>

        {/* Menu Items Grid Skeleton */}
        <div className="grid md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-8">
          {[1, 2, 3, 4].map((i) => (
            <MenuItemSkeleton key={i} />
          ))}
        </div>

        {/* CTA Button Skeleton */}
        <div className="text-center mt-16">
          <div className="w-80 h-14 bg-gray-200 rounded-full mx-auto relative overflow-hidden">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              style={{ backgroundSize: '200% 100%' }}
              {...shimmer}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export const HeroSkeleton = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content Skeleton */}
          <div className="space-y-8">
            {/* Badge */}
            <div className="w-64 h-12 bg-gray-300 rounded-full relative overflow-hidden">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                style={{ backgroundSize: '200% 100%' }}
                {...shimmer}
              />
            </div>

            {/* Title */}
            <div className="space-y-4">
              <div className="w-full h-16 bg-gray-300 rounded-lg relative overflow-hidden">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  style={{ backgroundSize: '200% 100%' }}
                  {...shimmer}
                />
              </div>
              <div className="w-3/4 h-16 bg-gray-300 rounded-lg relative overflow-hidden">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  style={{ backgroundSize: '200% 100%' }}
                  {...shimmer}
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-3">
              <div className="w-full h-6 bg-gray-300 rounded relative overflow-hidden">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  style={{ backgroundSize: '200% 100%' }}
                  {...shimmer}
                />
              </div>
              <div className="w-4/5 h-6 bg-gray-300 rounded relative overflow-hidden">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  style={{ backgroundSize: '200% 100%' }}
                  {...shimmer}
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="w-48 h-14 bg-gray-300 rounded-full relative overflow-hidden">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  style={{ backgroundSize: '200% 100%' }}
                  {...shimmer}
                />
              </div>
              <div className="w-48 h-14 bg-gray-300 rounded-full relative overflow-hidden">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  style={{ backgroundSize: '200% 100%' }}
                  {...shimmer}
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="text-center space-y-3">
                  <div className="w-16 h-16 bg-gray-300 rounded-2xl mx-auto relative overflow-hidden">
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                      style={{ backgroundSize: '200% 100%' }}
                      {...shimmer}
                    />
                  </div>
                  <div className="w-16 h-8 bg-gray-300 rounded mx-auto relative overflow-hidden">
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                      style={{ backgroundSize: '200% 100%' }}
                      {...shimmer}
                    />
                  </div>
                  <div className="w-20 h-4 bg-gray-300 rounded mx-auto relative overflow-hidden">
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                      style={{ backgroundSize: '200% 100%' }}
                      {...shimmer}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Image Skeleton */}
          <div className="relative">
            <div className="w-full h-96 lg:h-[600px] bg-gray-300 rounded-3xl relative overflow-hidden">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                style={{ backgroundSize: '200% 100%' }}
                {...shimmer}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const FeaturesSkeleton = () => {
  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-4">
        {/* Header Skeleton */}
        <div className="text-center mb-16">
          <div className="w-96 h-12 bg-gray-200 rounded-lg mx-auto mb-6 relative overflow-hidden">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              style={{ backgroundSize: '200% 100%' }}
              {...shimmer}
            />
          </div>
          <div className="w-2/3 h-6 bg-gray-200 rounded mx-auto relative overflow-hidden">
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
              style={{ backgroundSize: '200% 100%' }}
              {...shimmer}
            />
          </div>
        </div>

        {/* Features Grid Skeleton */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100">
              <div className="w-16 h-16 bg-gray-200 rounded-2xl mb-6 relative overflow-hidden">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  style={{ backgroundSize: '200% 100%' }}
                  {...shimmer}
                />
              </div>
              <div className="w-3/4 h-6 bg-gray-200 rounded mb-4 relative overflow-hidden">
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  style={{ backgroundSize: '200% 100%' }}
                  {...shimmer}
                />
              </div>
              <div className="space-y-2">
                <div className="w-full h-4 bg-gray-200 rounded relative overflow-hidden">
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                    style={{ backgroundSize: '200% 100%' }}
                    {...shimmer}
                  />
                </div>
                <div className="w-4/5 h-4 bg-gray-200 rounded relative overflow-hidden">
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                    style={{ backgroundSize: '200% 100%' }}
                    {...shimmer}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
