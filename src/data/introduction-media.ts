import { statSync } from 'node:fs';
import { join } from 'node:path';

const directory = '/media/introduction';

function available(filename: string) {
  const url = `${directory}/${filename}`;
  const file = statSync(join(process.cwd(), 'public', url), { throwIfNoEntry: false });
  return file?.isFile() && file.size > 0 ? url : undefined;
}

export const introductionMedia = {
  sources: [
    { src: available('introduction.mp4'), type: 'video/mp4' },
    { src: available('introduction.webm'), type: 'video/webm' },
  ].flatMap(({ src, type }) => src ? [{ src, type }] : []),
  poster: available('introduction-poster.webp') ?? '/assets/services-studio.webp',
  posterAlt: 'Yazid working at his desk beneath a red studio curtain',
  captions: available('introduction-en.vtt'),
  captionLanguage: 'en',
  captionLabel: 'English',
  label: 'Meet Yazid — A personal introduction',
  aspectRatio: '5 / 6',
  focalX: '50%',
  focalY: '36%',
};

export const reviewExample = {
  source: available('website-review.mp4'),
  poster: available('website-review-poster.webp'),
  captions: available('website-review-en.vtt'),
};
