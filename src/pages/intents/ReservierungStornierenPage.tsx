/**
 * Reservierung stornieren — 3-Schritt-Wizard.
 * Steps: 1) Reservierung mit Status „Reserviert“ auswählen → 2) Stornierung bestätigen → 3) Prüfen & stornieren.
 * Reads: reservierungen, reservierte_plaetze. Writes: reservierungen (status), reservierte_plaetze (status) — via the flow hook.
 * Composes: IntentWizardShell, EntitySelectStep, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IconArmchair } from '@tabler/icons-react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldNumber, fieldLookup } from '@/lib/journey';
import { useReservierungStornierenFlow } from '@/lib/journey/flows/ReservierungStornieren';
import { tx } from '@/i18n';

export default function ReservierungStornierenPage() {
  const [step, setStep] = useState(1);
  const flow = useReservierungStornierenFlow({
    steps: { reservierungen: 1 },
    items: {
      reservierungen: r => ({
        id: r.id,
        title: `${fieldText(r, 'besucher_firstname')} ${fieldText(r, 'besucher_lastname')}`.trim(),
        subtitle: fieldText(r, 'reservierungscode'),
        status: fieldLookup(r, 'status') ?? undefined,
      }),
    },
  });

  const picked = flow.targets.reservierungen?.record;
  const seats = flow.picks.reservierte_plaetze.records;

  return (
    <IntentWizardShell
      title={tx('Reservierung stornieren')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine Reservierung stornieren, damit ihre Plätze wieder frei werden.'),
        needs: [tx('Name oder Reservierungscode der Besucher:in')],
      }}
    >
      <WizardStep label={tx('Reservierung')} description={tx('Welche Reservierung soll storniert werden?')}>
        <EntitySelectStep
          {...flow.picks.reservierungen.select}
          {...flow.pick('reservierungen')}
          avatar="initials"
          searchPlaceholder={tx('Name oder Reservierungscode …')}
          emptyText={tx('Es gibt keine Reservierung mit Status „Reserviert“.')}
        />
      </WizardStep>

      <WizardStep
        label={tx('Bestätigen')}
        description={tx('Prüfe, welche Reservierung und welche Plätze freigegeben werden.')}
        needs={['reservierungen']}
      >
        <div className="space-y-4">
          {picked && (
            <div className="rounded-2xl border border-border bg-card p-4 overflow-hidden">
              <p className="font-medium text-foreground truncate">
                {`${fieldText(picked, 'besucher_firstname')} ${fieldText(picked, 'besucher_lastname')}`.trim()}
              </p>
              <p className="text-sm text-muted-foreground truncate">{fieldText(picked, 'reservierungscode')}</p>
            </div>
          )}
          <div className="rounded-2xl border border-border bg-card p-4 overflow-hidden">
            <p className="mb-2 text-sm font-medium text-foreground">{tx('Diese Plätze werden wieder frei')}</p>
            {seats.length === 0 ? (
              <p className="text-sm text-muted-foreground">{tx('Zu dieser Reservierung sind keine Plätze erfasst.')}</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {seats.map(s => (
                  <li
                    key={s.id}
                    className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-sm text-foreground"
                  >
                    <IconArmchair size={14} className="shrink-0 text-muted-foreground" />
                    {tx`Reihe ${fieldNumber(s, 'reihe') ?? '?'}, Platz ${fieldNumber(s, 'platznummer') ?? '?'}`}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(1)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            items={[{ key: 'neuer-status', label: tx('Neuer Status'), value: tx('Storniert') }]}
            confirmLabel={tx('Jetzt stornieren')}
            whatHappensNext={tx('Die Reservierung und alle ihre Plätze werden storniert, die Plätze sind wieder frei.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          title={tx('Reservierung storniert')}
          next={[
            { label: tx('Weitere stornieren'), onClick: () => { flow.reset(); setStep(1); } },
            { label: tx('Reservierung als bezahlt abhaken'), href: '#/intents/reservierung-als-bezahlt-abhaken' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
          whatHappensNext={tx('Die Plätze sind wieder frei und können neu vergeben werden.')}
        />
      )}
    </IntentWizardShell>
  );
}
