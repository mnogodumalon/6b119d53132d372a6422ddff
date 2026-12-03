/**
 * widgets/JoinQr.tsx — the plan's public pages as BOUND QR codes and links.
 *
 * @since 2026-11-26 (a QR view asked for its page by an entity the page has no link to and
 *        read „noch nicht veröffentlicht“ over a published page)
 *
 * GENERATED FROM THE PLAN — one component and one hook per public page, already tied to
 * its page. Place it; never name an entity or a slug, never call PublicPageQr or
 * usePublicPageLink yourself for a page listed here:
 *   <PlaetzeReservierenQr size="34vh" />   → #/public/plaetze-reservieren (one link for everybody)
 *   <StartseiteFreiePlaetzeQr size="34vh" />   → #/public/startseite-freie-plaetze (one link for everybody)
 * Every component takes the QR's own props (size, showLink, linkClassName …).
 */
import { PublicPageQr, usePublicPageLink, type PublicPageQrProps } from '@/components/widgets/PublicPageQr';

type QrProps = Omit<PublicPageQrProps, 'entity' | 'recordId' | 'page'>;
type ForRecord = QrProps & { recordId: string | null | undefined };

/** „plaetze-reservieren“ — one link for everybody — Besucher wählen eine Aufführung, klicken im Saalplan ihre Plätze an (höchstens 8), wählen je Platz Erwachsene oder ermäßigt, geben Namen, Kontakt und optional N */
export function PlaetzeReservierenQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="plaetze-reservieren" {...qr} />;
}
export function usePlaetzeReservierenLink() {
  return usePublicPageLink('', null, 'plaetze-reservieren');
}

/** „startseite-freie-plaetze“ — one link for everybody — Startseite: zeigt je Aufführung Datum, Ort und Plätze insgesamt sowie die belegten Plätze, daraus ergibt sich, wie viele Plätze je Abend noch frei sind. Es werd */
export function StartseiteFreiePlaetzeQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="startseite-freie-plaetze" {...qr} />;
}
export function useStartseiteFreiePlaetzeLink() {
  return usePublicPageLink('', null, 'startseite-freie-plaetze');
}
