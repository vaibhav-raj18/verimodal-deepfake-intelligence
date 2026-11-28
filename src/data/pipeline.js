import { MODALITIES } from './modalities.js';
import { Combine } from 'lucide-react';

export const PIPELINE = [
  {
    id: 'visual',
    title: 'Visual feature extraction',
    icon: MODALITIES.visual.icon,
    summary: 'Looks at the face frame by frame for traces left behind by synthesis or editing.',
    steps: [
      'Frame sampling',
      'Facial region extraction',
      'Spatial artifact identification',
      'Boundary inconsistency detection',
      'Temporal irregularity detection',
    ],
    output: 'Visual representation',
  },
  {
    id: 'audio',
    title: 'Audio feature extraction',
    icon: MODALITIES.audio.icon,
    summary: 'Studies the soundtrack on its own, without reference to the picture.',
    steps: [
      'Audio signal analysis',
      'Spectral representation',
      'Voice pattern examination',
      'Acoustic consistency analysis',
    ],
    output: 'Audio representation',
  },
  {
    id: 'lip',
    title: 'Lip and speech alignment',
    icon: MODALITIES.lipSync.icon,
    summary: 'Checks that what the mouth does matches what the voice says, and when.',
    steps: [
      'Mouth movement analysis',
      'Speech timing comparison',
      'Cross-modal synchronization',
      'Lip-sync anomaly identification',
    ],
    output: 'Lip-sync representation',
  },
  {
    id: 'fusion',
    title: 'Multimodal fusion',
    icon: Combine,
    summary: 'Brings the three views together so one signal can confirm or overrule another.',
    steps: [
      'Combining visual, lip and audio representations',
      'Overall authenticity prediction',
      'Suspicious segment localization',
    ],
    output: 'Authenticity score and flagged segments',
  },
];

/** Labels shown while a demo analysis is running (one per simulated step). */
export const ANALYSIS_STAGES = [
  'Sampling frames and extracting face regions',
  'Building the audio spectral representation',
  'Comparing mouth movement with speech timing',
  'Fusing visual, audio and lip-sync evidence',
  'Localizing suspicious segments',
];
