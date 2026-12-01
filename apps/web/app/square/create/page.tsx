import React from 'react';
import type { Metadata } from 'next';
import { CreatePostScreen } from '@/components/create/CreatePostScreen';

export const metadata: Metadata = {
  title: 'Create Post — Kigio Live Square',
  description: 'Create text, photo, and video community posts with live preview for Kigio Live Square.',
};

export default function SquareCreatePage() {
  return <CreatePostScreen />;
}
