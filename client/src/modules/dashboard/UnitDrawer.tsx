import { useEffect, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { type Resolver, type SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type { StatusCode, Unit } from "../../api/types";
import type { CreateUnitPayload } from "../../api/types";

const baseSchema = z.object({
  callsign: z.string().min(1, "Pflichtfeld"),
  radioName: z.string().min(1, "Pflichtfeld"),
  statusId: z.coerce.number().int().positive(),
  remarks: z.string().max(512).optional(),
  priority: z.coerce.number().int().min(0).max(99).default(0),
  dnPrimary: z.string().max(32).optional(),
  primaryName: z.string().max(64).optional(),
  primaryRank: z.string().max(64).optional(),
  dnCaller: z.string().max(32).optional(),
  callerName: z.string().max(64).optional(),
  callerRank: z.string().max(64).optional(),
  dnPassenger: z.string().max(32).optional(),
  passengerName: z.string().max(64).optional(),
  passengerRank: z.string().max(64).optional(),
  dnInterior: z.string().max(32).optional(),
  interiorName: z.string().max(64).optional(),
  interiorRank: z.string().max(64).optional(),
});

export type UnitFormValues = z.infer<typeof baseSchema>;

interface UnitDrawerProps {
  open: boolean;
  statuses: StatusCode[];
  editingUnit?: Unit;
  onClose: () => void;
  onSubmit: (values: CreateUnitPayload, editingUnit?: Unit) => Promise<void>;
  loading?: boolean;
}

export const UnitDrawer = ({ open, statuses, editingUnit, onClose, onSubmit, loading }: UnitDrawerProps) => {
  const resolver = zodResolver(baseSchema) as Resolver<UnitFormValues>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UnitFormValues>({
    resolver,
    defaultValues: {
      statusId: statuses[0]?.id,
      priority: 0,
    },
  });

  useEffect(() => {
    if (editingUnit) {
      reset({
        callsign: editingUnit.callsign,
        radioName: editingUnit.radioName,
        statusId: editingUnit.statusId,
        remarks: editingUnit.remarks ?? "",
        priority: editingUnit.priority,
        dnPrimary: editingUnit.dnPrimary ?? "",
        primaryName: editingUnit.primaryName ?? "",
        primaryRank: editingUnit.primaryRank ?? "",
        dnCaller: editingUnit.dnCaller ?? "",
        callerName: editingUnit.callerName ?? "",
        callerRank: editingUnit.callerRank ?? "",
        dnPassenger: editingUnit.dnPassenger ?? "",
        passengerName: editingUnit.passengerName ?? "",
        passengerRank: editingUnit.passengerRank ?? "",
        dnInterior: editingUnit.dnInterior ?? "",
        interiorName: editingUnit.interiorName ?? "",
        interiorRank: editingUnit.interiorRank ?? "",
      });
    } else {
      reset({ statusId: statuses[0]?.id, priority: 0 });
    }
  }, [editingUnit, reset, statuses]);

  useEffect(() => {
    if (!open) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const sanitize = (value?: string | null) => {
    if (value === undefined || value === null) return null;
    const trimmed = value.trim();
    return trimmed.length ? trimmed : null;
  };

  const submitHandler: SubmitHandler<UnitFormValues> = async (values) => {
    const payload: CreateUnitPayload = {
      callsign: values.callsign.trim(),
      radioName: values.radioName.trim(),
      statusId: values.statusId,
      priority: values.priority,
      remarks: sanitize(values.remarks),
      dnPrimary: sanitize(values.dnPrimary),
      primaryName: sanitize(values.primaryName),
      primaryRank: sanitize(values.primaryRank),
      dnCaller: sanitize(values.dnCaller),
      callerName: sanitize(values.callerName),
      callerRank: sanitize(values.callerRank),
      dnPassenger: sanitize(values.dnPassenger),
      passengerName: sanitize(values.passengerName),
      passengerRank: sanitize(values.passengerRank),
      dnInterior: sanitize(values.dnInterior),
      interiorName: sanitize(values.interiorName),
      interiorRank: sanitize(values.interiorRank),
    };

    await onSubmit(payload, editingUnit);
    onClose();
  };

  const modalTitle = editingUnit ? "Einheit bearbeiten" : "Neue Einheit";
  const modalSubtitle = editingUnit ? editingUnit.callsign : "Schnell erfassen";

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  if (!open) {
    return null;
  }

  return createPortal(
    <div className="modal modal--open" role="presentation" onMouseDown={handleBackdropClick}>
      <div className="modal__panel" role="dialog" aria-modal="true" aria-labelledby="unit-modal-title">
        <header className="modal__header">
          <div>
            <p className="modal__eyebrow">Leitstelle</p>
            <h2 id="unit-modal-title">{modalTitle}</h2>
            <p className="modal__subtitle">{modalSubtitle}</p>
          </div>
          <div className="modal__header-actions">
            <span className="modal__badge">Live Sync</span>
            <button type="button" className="ghost" onClick={onClose}>
              Schließen
            </button>
          </div>
        </header>

        <form className="modal-form" onSubmit={handleSubmit(submitHandler)}>
          <section className="modal-section">
            <div className="modal-section__head">
              <h3>Allgemein</h3>
              <p>Basisdaten für Ruf & Status</p>
            </div>
            <div className="modal-grid modal-grid--two">
              <label>
                Rufname
                <input {...register("callsign")} placeholder="Adam 1" />
                {errors.callsign && <span className="form-error">{errors.callsign.message}</span>}
              </label>
              <label>
                Funkrufname
                <input {...register("radioName")} placeholder="Adam" />
                {errors.radioName && <span className="form-error">{errors.radioName.message}</span>}
              </label>
            </div>
            <div className="modal-grid modal-grid--two">
              <label>
                Status
                <select {...register("statusId", { valueAsNumber: true })}>
                  {statuses.map((status) => (
                    <option key={status.id} value={status.id}>
                      {status.code} · {status.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Priorität
                <input type="number" min={0} max={99} {...register("priority", { valueAsNumber: true })} />
              </label>
            </div>
            <label className="modal-textarea">
              Bemerkungen
              <textarea rows={3} {...register("remarks")} placeholder="Kurznotiz" />
            </label>
          </section>

          <section className="modal-section">
            <div className="modal-section__head">
              <h3>Besatzung</h3>
              <p>Alle Mitglieder für Besetzt-Anzeige</p>
            </div>
            <div className="modal-grid modal-grid--three">
              <label className="modal-field--dn">
                DN Fahrer
                <input {...register("dnPrimary")} placeholder="153" />
              </label>
              <label>
                Fahrer Name
                <input {...register("primaryName")} placeholder="John Nougat" />
              </label>
              <label>
                Fahrer Rang
                <input {...register("primaryRank")} placeholder="Officer I" />
              </label>
            </div>

            <div className="modal-grid modal-grid--three">
              <label className="modal-field--dn">
                DN Caller
                <input {...register("dnCaller")} placeholder="152" />
              </label>
              <label>
                Caller Name
                <input {...register("callerName")} placeholder="Miguel Torrez" />
              </label>
              <label>
                Caller Rang
                <input {...register("callerRank")} placeholder="Officer II" />
              </label>
            </div>

            <div className="modal-grid modal-grid--three">
              <label className="modal-field--dn">
                DN Beifahrer
                <input {...register("dnPassenger")} placeholder="154" />
              </label>
              <label>
                Beifahrer Name
                <input {...register("passengerName")} placeholder="Maxi" />
              </label>
              <label>
                Beifahrer Rang
                <input {...register("passengerRank")} placeholder="Schmidt" />
              </label>
            </div>

            <div className="modal-grid modal-grid--three">
              <label className="modal-field--dn">
                DN Innendienst
                <input {...register("dnInterior")} placeholder="184" />
              </label>
              <label>
                Innendienst Name
                <input {...register("interiorName")} placeholder="James" />
              </label>
              <label>
                Innendienst Rang
                <input {...register("interiorRank")} placeholder="Rookie" />
              </label>
            </div>
          </section>

          <footer className="modal__footer">
            <button type="button" className="ghost" onClick={onClose}>
              Abbrechen
            </button>
            <button type="submit" disabled={loading}>
              {loading ? "Speichern…" : editingUnit ? "Aktualisieren" : "Anlegen"}
            </button>
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  );
};
