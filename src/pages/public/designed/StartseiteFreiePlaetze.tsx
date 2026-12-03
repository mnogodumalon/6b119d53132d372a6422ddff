// Generated from the plan — the page „startseite-freie-plaetze“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedList } from '@/components/public/DesignedList';
import { PAGE_BLOCKS } from '@/config/designs';
import { useStartseiteFreiePlaetzePage } from '@/lib/journey/pages/StartseiteFreiePlaetze';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { list: DesignedList } as unknown as BlockDrawers;

export default function StartseiteFreiePlaetze() {
  return <DesignedPage slug="startseite-freie-plaetze" blocks={PAGE_BLOCKS['startseite-freie-plaetze']} page={useStartseiteFreiePlaetzePage()} draw={DRAW} />;
}
