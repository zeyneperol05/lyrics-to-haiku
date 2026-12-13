import type { Poem } from './poem.js';

export interface Track {
  title: string;
  subtitle: string;
  language: string;
  colors: string[];
  notes?: number[];
  preview?: string;
  poem: Poem;
}

export const tracks: Track[] = [
  {
    title: 'Last Train', subtitle: 'No. 01  /  Evening', language: 'Türkçe',
    colors: ['#354e75','#ea8878','#ffcb88','#fcdf98','#556080','#32405e','#192940'],
    notes: [62,69,72,76,74,69,65,64,62,69,72,77,76,72,69,65],
    poem: {haiku_english: 'Rain taps the last train\nA song slips through wet windows\nDawn hums it again',
      haiku_original: 'Son trende yağmur\nIslak camda bir şarkı\nŞafak mırıldanır',
      emotions: {nostalgia: .8, calm: .6, hope: .4}}
  },
  {
    title: 'Salt Air', subtitle: 'No. 02  /  Morning', language: 'Italiano',
    colors: ['#225567','#69b6b5','#ffe7bc','#fff5d2','#488489','#23646c','#123f50'],
    notes: [67,71,74,79,78,74,71,69,67,71,74,81,79,74,71,67],
    poem: {haiku_english: 'Salt dries on my hands\nA blue boat cuts through the mist\nThe gulls wake the town',
      haiku_original: 'Sale sulle mani\nBarca blu nella nebbia\nSi sveglia la città',
      emotions: {joy: .85, freedom: .7, calm: .55}}
  },
  {
    title: 'Afterglow', subtitle: 'No. 03  /  Dusk', language: '',
    colors: ['#463762','#b46d87','#f5ae79','#ffce8b','#835175','#4c3559','#261e3e'],
    notes: [57,64,69,72,71,67,64,62,60,67,72,76,74,71,67,60],
    poem: {haiku_english: 'The last light lingers\nYou wave from the other hill\nOur shadows still touch',
      haiku_original: null, emotions: {longing: .9, love: .8, wonder: .35}}
  }
];
