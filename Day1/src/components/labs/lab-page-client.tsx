'use client';

import type { LabConfig } from '@/types/lab';
import { Lab01View } from '@/labs/lab-01/lab-01-view';
import { Lab02View } from '@/labs/lab-02/lab-02-view';
import { Lab03View } from '@/labs/lab-03/lab-03-view';
import { Lab04View } from '@/labs/lab-04/lab-04-view';
import { Lab05View } from '@/labs/lab-05/lab-05-view';
import { Lab06View } from '@/labs/lab-06/lab-06-view';
import { Lab07View } from '@/labs/lab-07/lab-07-view';
import { Lab08View } from '@/labs/lab-08/lab-08-view';

export function LabPageClient({ lab }: { lab: LabConfig }) {
  switch (lab.id) {
    case 'lab-01':
      return <Lab01View lab={lab} />;
    case 'lab-02':
      return <Lab02View lab={lab} />;
    case 'lab-03':
      return <Lab03View lab={lab} />;
    case 'lab-04':
      return <Lab04View lab={lab} />;
    case 'lab-05':
      return <Lab05View lab={lab} />;
    case 'lab-06':
      return <Lab06View lab={lab} />;
    case 'lab-07':
      return <Lab07View lab={lab} />;
    case 'lab-08':
      return <Lab08View lab={lab} />;
  }
}
