/**
 * Reservierung als bezahlt abhaken — 3-Schritt-Wizard für die Abendkasse.
 * Steps: 1) Reservierung per Code wählen → 2) Gesamtpreis und Plätze prüfen → 3) Als bezahlt abhaken (Prüfen & bestätigen).
 * Reads: reservierungen. Writes: reservierungen (status=bezahlt, bezahlt_am=jetzt) über den Flow-Hook.
 * Composes: IntentWizardShell, EntitySelectStep, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IconTicket, IconUsers, IconCash } from '@tabler/icons-react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldNumber, fieldLookup } from '@/lib/journey';
import { useReservierungAlsBezahltAbhakenFlow } from '@/lib/journey/flows/ReservierungAlsBezahltAbhaken';
import { formatCurrency } from '@/lib/formatters';
import { tx } from '@/i18n';

export default function ReservierungAlsBezahltAbhakenPage() {
  const [step, setStep] = useState(1);
  const flow = useReservierungAlsBezahltAbhakenFlow({
    steps: { reservierungen: 1 },
    items: {
      reservierungen: (r, ctx) => ({
        id: r.id,
        title: fieldText(r, 'reservierungscode'),
        subtitle: `${fieldText(r, 'besucher_firstname')} ${fieldText(r, 'besucher_lastname')}`.trim()
          + (ctx.ref('auffuehrung') ? ` · ${ctx.ref('auffuehrung')}` : ''),
      }),
    },
    where: {
      reservierungen: r => fieldLookup(r, 'status')?.key === 'reserviert',
    },
  });

  const pickedId = flow.pick('reservierungen').selectedId;
  const record = pickedId ? flow.picks.reservierungen.recordOf(pickedId) : undefined;

  const erwachsene = record ? fieldNumber(record, 'anzahl_erwachsene') ?? 0 : 0;
  const ermaessigt = record ? fieldNumber(record, 'anzahl_ermaessigt') ?? 0 : 0;
  const gesamtpreis = record ? fieldNumber(record, 'gesamtpreis') : null;
  const code = record ? fieldText(record, 'reservierungscode') : '';
  const name = record
    ? `${fieldText(record, 'besucher_firstname')} ${fieldText(record, 'besucher_lastname')}`.trim()
    : '';
  const auffuehrung = record ? flow.picks.reservierungen.refLabel(record, 'auffuehrung') : undefined;

  return (
    <IntentWizardShell
      title={tx('Reservierung als bezahlt abhaken')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Reservierung per Code finden und die Zahlung an der Abendkasse abhaken.'),
        needs: [tx('Reservierungscode oder Name des Besuchers')],
      }}
    >
      <WizardStep label={tx('Reservierung')} description={tx('Code oder Name eingeben und die Reservierung antippen.')}>
        <EntitySelectStep
          {...flow.picks.reservierungen.select}
          {...flow.pick('reservierungen')}
          avatar="none"
          searchPlaceholder={tx('Reservierungscode oder Name …')}
          emptyText={tx('Keine offene Reservierung mit diesem Code gefunden.')}
        />
      </WizardStep>

      <WizardStep label={tx('Prüfen')} heading={tx('Preis und Plätze prüfen')} description={tx('Stimmt der Betrag, den der Besucher zahlt?')}>
        {record ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-4 overflow-hidden space-y-4">
              <div className="flex items-center gap-3 min-w-0">
                <IconTicket size={20} className="shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <div className="font-semibold truncate">{code}</div>
                  <div className="text-sm text-muted-foreground truncate">
                    {name}{auffuehrung ? ` · ${auffuehrung}` : ''}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-muted p-3 flex items-center gap-3">
                  <IconUsers size={20} className="shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <div className="text-xs text-muted-foreground">{tx('Plätze')}</div>
                    <div className="font-semibold">{erwachsene + ermaessigt}</div>
                    <div className="text-xs text-muted-foreground">
                      {tx`${erwachsene} Erwachsene · ${ermaessigt} ermäßigt`}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-primary/10 p-3 flex items-center gap-3">
                  <IconCash size={20} className="shrink-0 text-primary" />
                  <div className="min-w-0">
                    <div className="text-xs text-muted-foreground">{tx('Zu zahlen')}</div>
                    <div className="text-2xl font-bold truncate">
                      {gesamtpreis != null ? formatCurrency(gesamtpreis) : '—'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <StepNav onBack={() => setStep(1)} nextStepLabel={tx('Bestätigen')} />
          </div>
        ) : (
          <StepNav onBack={() => setStep(1)} nextDisabled>
            {tx('Dieser Schritt braucht die Auswahl aus Schritt 1.')}
          </StepNav>
        )}
      </WizardStep>

      <WizardStep label={tx('Abhaken')} heading={tx('Als bezahlt abhaken')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            confirmLabel={tx('Als bezahlt abhaken')}
            items={[
              { key: 'neuer_status', label: tx('Neuer Status'), value: tx('Bezahlt') },
              ...(gesamtpreis != null
                ? [{ key: 'betrag', label: tx('Kassiert'), value: formatCurrency(gesamtpreis) }]
                : []),
            ]}
            whatHappensNext={tx('Die Reservierung wird als bezahlt markiert, der Zeitpunkt wird automatisch gespeichert.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          actions={{ copy: false, print: false }}
          next={[
            { label: tx('Nächste Reservierung abhaken'), onClick: () => { flow.reset(); setStep(1); } },
            { label: tx('Reservierung stornieren'), href: '#/intents/reservierung-stornieren' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
